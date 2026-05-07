const { query } = require('../config/database');

// Helper to build filter SQL
function buildFilterSql(filters, userTableAlias = 'u', degreeTableAlias = 'd') {
  let sql = '';
  const params = [];

  if (filters.programme) {
    sql += ` AND ${degreeTableAlias}.title = ?`;
    params.push(filters.programme);
  }

  if (filters.year) {
    sql += ` AND YEAR(${degreeTableAlias}.completion_date) = ?`;
    params.push(Number(filters.year));
  }

  return { sql, params };
}

// Summary stats for dashboard header
async function getDashboardSummary(filters = {}) {
  const { sql, params } = buildFilterSql(filters, 'u', 'd');
  
  const [users, profiles, bids, featured] = await Promise.all([
    query(`SELECT COUNT(DISTINCT u.id) AS count FROM users u JOIN degrees d ON u.id = d.user_id WHERE u.role = 'alumnus' ${sql}`, params),
    query(`SELECT COUNT(DISTINCT ap.user_id) AS count FROM alumni_profiles ap JOIN degrees d ON ap.user_id = d.user_id WHERE 1=1 ${sql}`, params),
    query(`SELECT COUNT(DISTINCT b.id) AS count FROM bids b JOIN degrees d ON b.user_id = d.user_id WHERE 1=1 ${sql}`, params),
    query(`SELECT COUNT(DISTINCT fs.winner_user_id, MONTH(fs.display_date), YEAR(fs.display_date)) AS count FROM featured_slots fs JOIN degrees d ON fs.winner_user_id = d.user_id WHERE fs.status IN ('ACTIVE', 'CLOSED') ${sql}`, params)
  ]);

  return {
    totalAlumni: users[0].count,
    totalProfiles: profiles[0].count,
    totalBids: bids[0].count,
    totalFeatured: featured[0].count
  };
}

// Qualification distribution
async function getQualificationDistribution(filters = {}) {
  const { sql, params } = buildFilterSql(filters, 'u', 'd');
  
  const [degrees, certifications, licences, shortCourses] = await Promise.all([
    query(`SELECT COUNT(*) AS count FROM degrees d JOIN users u ON d.user_id = u.id WHERE 1=1 ${sql}`, params),
    query(`SELECT COUNT(*) AS count FROM certifications c LEFT JOIN degrees d ON c.user_id = d.user_id WHERE 1=1 ${sql}`, params),
    query(`SELECT COUNT(*) AS count FROM licences l LEFT JOIN degrees d ON l.user_id = d.user_id WHERE 1=1 ${sql}`, params),
    query(`SELECT COUNT(*) AS count FROM short_courses sc LEFT JOIN degrees d ON sc.user_id = d.user_id WHERE 1=1 ${sql}`, params)
  ]);

  return {
    degrees: degrees[0].count,
    certifications: certifications[0].count,
    licences: licences[0].count,
    shortCourses: shortCourses[0].count
  };
}

// Registration trends
async function getRegistrationTrends(filters = {}) {
  const { sql, params } = buildFilterSql(filters, 'u', 'd');
  return query(
    `SELECT DATE_FORMAT(u.created_at, '%Y-%m') AS month, COUNT(*) AS count
     FROM users u
     JOIN degrees d ON u.id = d.user_id
     WHERE u.role = 'alumnus' ${sql}
     GROUP BY month
     ORDER BY month ASC`,
    params
  );
}

// Employment by industry sector
async function getEmploymentBySector(filters = {}) {
  const { sql, params } = buildFilterSql(filters, 'u', 'd');
  return query(
    `SELECT eh.industry, COUNT(*) AS count
     FROM employment_history eh
     LEFT JOIN degrees d ON eh.user_id = d.user_id
     WHERE 1=1 ${sql}
     GROUP BY eh.industry
     ORDER BY count DESC`,
    params
  );
}

// Most common job titles
async function getCommonJobTitles(filters = {}) {
  const { sql, params } = buildFilterSql(filters, 'u', 'd');
  return query(
    `SELECT eh.role_title, COUNT(*) AS count
     FROM employment_history eh
     LEFT JOIN degrees d ON eh.user_id = d.user_id
     WHERE 1=1 ${sql}
     GROUP BY eh.role_title
     ORDER BY count DESC
     LIMIT 10`,
    params
  );
}

// Top 10 employers
async function getTopEmployers(filters = {}) {
  const { sql, params } = buildFilterSql(filters, 'u', 'd');
  return query(
    `SELECT eh.company_name, COUNT(*) AS count
     FROM employment_history eh
     LEFT JOIN degrees d ON eh.user_id = d.user_id
     WHERE 1=1 ${sql}
     GROUP BY eh.company_name
     ORDER BY count DESC
     LIMIT 10`,
    params
  );
}

// Geographical distribution
async function getGeographicalDistribution(filters = {}) {
  const { sql, params } = buildFilterSql(filters, 'u', 'd');
  return query(
    `SELECT ap.location, COUNT(*) AS count
     FROM alumni_profiles ap
     JOIN degrees d ON ap.user_id = d.user_id
     WHERE ap.location IS NOT NULL ${sql}
     GROUP BY ap.location
     ORDER BY count DESC`,
    params
  );
}

// Skills gap analysis - Enhanced with scenarios
async function getSkillsGapAnalysis(filters = {}) {
  const { sql, params } = buildFilterSql(filters, 'u', 'd');
  
  // Get curriculum modules
  const modules = await query('SELECT module_code, module_title, skills_tags FROM course_modules');

  // Get alumni skills from certifications/short courses
  const alumniSkills = await query(
    `SELECT c.skills 
     FROM certifications c 
     JOIN degrees d ON c.user_id = d.user_id 
     WHERE c.skills IS NOT NULL ${sql}
     UNION ALL
     SELECT sc.skills 
     FROM short_courses sc 
     JOIN degrees d ON sc.user_id = d.user_id 
     WHERE sc.skills IS NOT NULL ${sql}
     UNION ALL
     SELECT l.skills 
     FROM licences l 
     JOIN degrees d ON l.user_id = d.user_id 
     WHERE l.skills IS NOT NULL ${sql}`,
    [...params, ...params, ...params]
  );

  const allAcquiredSkills = alumniSkills
    .flatMap(r => (r.skills || '').split(',').map(s => s.trim().toLowerCase()))
    .filter(s => s.length > 0);

  // Group acquired skills to find common ones NOT in curriculum
  const skillCounts = {};
  allAcquiredSkills.forEach(s => {
    skillCounts[s] = (skillCounts[s] || 0) + 1;
  });

  const curriculumSkills = modules
    .flatMap(m => m.skills_tags.split(',').map(s => s.trim().toLowerCase()))
    .filter(s => s.length > 0);

  const uniqueCurriculumSkills = new Set(curriculumSkills);

  // Gaps are skills alumni have but curriculum doesn't
  const gaps = Object.entries(skillCounts)
    .filter(([skill]) => !uniqueCurriculumSkills.has(skill))
    .map(([skill, count]) => {
      let severity = 'emerging';
      if (count > 5) severity = 'critical';
      else if (count > 2) severity = 'significant';

      return {
        skill,
        alumniCount: count,
        severity,
        category: 'Market Demand'
      };
    })
    .sort((a, b) => b.alumniCount - a.alumniCount);

  return gaps;
}

// Profile completeness
async function getProfileCompleteness(filters = {}) {
  const { sql, params } = buildFilterSql(filters, 'u', 'd');
  const rows = await query(
    `SELECT
       COUNT(*) AS total,
       SUM(CASE WHEN ap.biography IS NOT NULL AND ap.biography != '' THEN 1 ELSE 0 END) AS withBio,
       SUM(CASE WHEN ap.linkedin_url IS NOT NULL AND ap.linkedin_url != '' THEN 1 ELSE 0 END) AS withLinkedin,
       SUM(CASE WHEN ap.profile_image_url IS NOT NULL AND ap.profile_image_url != '' THEN 1 ELSE 0 END) AS withImage,
       SUM(CASE WHEN (ap.biography IS NOT NULL AND ap.biography != '') 
                 AND (ap.linkedin_url IS NOT NULL AND ap.linkedin_url != '') 
                 AND (ap.profile_image_url IS NOT NULL AND ap.profile_image_url != '') THEN 1 ELSE 0 END) AS fullyComplete
     FROM alumni_profiles ap
     LEFT JOIN degrees d ON ap.user_id = d.user_id
     WHERE 1=1 ${sql}`,
    params
  );

  const r = rows[0] || { total: 0, withBio: 0, withLinkedin: 0, withImage: 0, fullyComplete: 0 };
  return {
    total: r.total,
    withBio: r.withBio,
    withLinkedin: r.withLinkedin,
    withImage: r.withImage,
    fullyComplete: r.fullyComplete,
    incomplete: r.total - r.fullyComplete
  };
}

// Bidding trends
async function getBiddingTrends(filters = {}) {
  const { sql, params } = buildFilterSql(filters, 'u', 'd');
  return query(
    `SELECT DATE(b.created_at) AS bid_date,
            COUNT(*) AS bid_count,
            ROUND(AVG(b.amount), 2) AS avg_amount
     FROM bids b
     JOIN degrees d ON b.user_id = d.user_id
     WHERE 1=1 ${sql}
     GROUP BY bid_date
     ORDER BY bid_date ASC`,
    params
  );
}

// Top featured alumni
async function getTopFeaturedAlumni(filters = {}) {
  const { sql, params } = buildFilterSql(filters, 'u', 'd');
  return query(
    `SELECT ap.first_name, ap.last_name, u.email, COUNT(fs.id) AS win_count
     FROM featured_slots fs
     INNER JOIN users u ON u.id = fs.winner_user_id
     LEFT JOIN alumni_profiles ap ON ap.user_id = fs.winner_user_id
     JOIN degrees d ON fs.winner_user_id = d.user_id
     WHERE fs.status IN ('SCHEDULED', 'ACTIVE', 'CLOSED') ${sql}
     GROUP BY fs.winner_user_id
     ORDER BY win_count DESC
     LIMIT 10`,
    params
  );
}

// Monthly active users
async function getMonthlyActiveUsers(filters = {}) {
  const { sql, params } = buildFilterSql(filters, 'u', 'd');
  return query(
    `SELECT DATE_FORMAT(le.logged_in_at, '%Y-%m') AS month,
            COUNT(DISTINCT le.user_id) AS active_users
     FROM login_events le
     JOIN degrees d ON le.user_id = d.user_id
     WHERE 1=1 ${sql}
     GROUP BY month
     ORDER BY month ASC`,
    params
  );
}

// Employment timeline
async function getEmploymentTimeline(filters = {}) {
  const { sql, params } = buildFilterSql(filters, 'u', 'd');
  return query(
    `SELECT YEAR(eh.start_date) AS year, COUNT(*) AS count
     FROM employment_history eh
     JOIN degrees d ON eh.user_id = d.user_id
     WHERE 1=1 ${sql}
     GROUP BY year
     ORDER BY year ASC`,
    params
  );
}

async function getAlumniWithFilters(filters = {}) {
  let sql = `
    SELECT DISTINCT
      ap.user_id,
      ap.first_name,
      ap.last_name,
      ap.biography,
      ap.linkedin_url,
      ap.profile_image_url,
      ap.appearance_count,
      ap.location,
      u.email,
      d.title AS degree_programme,
      YEAR(d.completion_date) AS graduation_year,
      eh.industry,
      (SELECT COUNT(*) FROM login_events le WHERE le.user_id = ap.user_id) AS login_count
    FROM alumni_profiles ap
    JOIN users u ON ap.user_id = u.id
    LEFT JOIN degrees d ON ap.user_id = d.user_id
    LEFT JOIN employment_history eh ON ap.user_id = eh.user_id
    WHERE 1=1
  `;
  const params = [];

  if (filters.programme) {
    sql += ' AND d.title = ?';
    params.push(filters.programme);
  }

  if (filters.year) {
    sql += ' AND YEAR(d.completion_date) = ?';
    params.push(Number(filters.year));
  }

  if (filters.industry) {
    sql += ' AND eh.industry = ?';
    params.push(filters.industry);
  }

  sql += ' ORDER BY ap.last_name, ap.first_name';

  return query(sql, params);
}

module.exports = {
  getQualificationDistribution,
  getRegistrationTrends,
  getEmploymentBySector,
  getCommonJobTitles,
  getTopEmployers,
  getGeographicalDistribution,
  getSkillsGapAnalysis,
  getProfileCompleteness,
  getBiddingTrends,
  getTopFeaturedAlumni,
  getMonthlyActiveUsers,
  getEmploymentTimeline,
  getDashboardSummary,
  getAlumniWithFilters
};
