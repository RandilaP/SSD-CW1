const { query } = require('../config/database');

// Qualification distribution: count of degrees, certifications, licences, short courses
async function getQualificationDistribution() {
  const [degrees, certifications, licences, shortCourses] = await Promise.all([
    query('SELECT COUNT(*) AS count FROM degrees'),
    query('SELECT COUNT(*) AS count FROM certifications'),
    query('SELECT COUNT(*) AS count FROM licences'),
    query('SELECT COUNT(*) AS count FROM short_courses')
  ]);

  return {
    degrees: degrees[0].count,
    certifications: certifications[0].count,
    licences: licences[0].count,
    shortCourses: shortCourses[0].count
  };
}

// Registration trends: signups grouped by month
async function getRegistrationTrends() {
  return query(
    `SELECT DATE_FORMAT(created_at, '%Y-%m') AS month, COUNT(*) AS count
     FROM users
     WHERE role = 'alumnus'
     GROUP BY month
     ORDER BY month ASC`
  );
}

// Employment by sector: group by company name
async function getEmploymentBySector() {
  return query(
    `SELECT company_name, COUNT(*) AS count
     FROM employment_history
     GROUP BY company_name
     ORDER BY count DESC
     LIMIT 15`
  );
}

// Skills gap: compare alumni certifications/courses against curriculum modules
async function getSkillsGapAnalysis() {
  // Get all curriculum skills
  const modules = await query('SELECT module_code, module_title, skills_tags FROM course_modules');

  // Get all alumni qualification titles (as a proxy for skills)
  const alumniSkills = await query(
    `SELECT title FROM certifications
     UNION ALL
     SELECT title FROM short_courses
     UNION ALL
     SELECT title FROM degrees
     UNION ALL
     SELECT title FROM licences`
  );

  const alumniTitles = alumniSkills.map(r => r.title.toLowerCase());

  // For each module, check how many alumni have a matching qualification
  const gaps = modules.map(mod => {
    const tags = mod.skills_tags.split(',').map(t => t.trim().toLowerCase());
    let matchCount = 0;

    for (const title of alumniTitles) {
      for (const tag of tags) {
        if (title.includes(tag)) {
          matchCount++;
          break;
        }
      }
    }

    return {
      moduleCode: mod.module_code,
      moduleTitle: mod.module_title,
      skillsTags: tags,
      alumniCoverage: matchCount,
      totalAlumniQualifications: alumniTitles.length,
      coveragePercent: alumniTitles.length > 0
        ? Math.round((matchCount / alumniTitles.length) * 100)
        : 0
    };
  });

  return gaps;
}

// Profile completeness breakdown
async function getProfileCompleteness() {
  const rows = await query(
    `SELECT
       COUNT(*) AS total,
       SUM(CASE WHEN biography IS NOT NULL AND biography != '' THEN 1 ELSE 0 END) AS withBio,
       SUM(CASE WHEN linkedin_url IS NOT NULL AND linkedin_url != '' THEN 1 ELSE 0 END) AS withLinkedin,
       SUM(CASE WHEN profile_image_url IS NOT NULL AND profile_image_url != '' THEN 1 ELSE 0 END) AS withImage
     FROM alumni_profiles`
  );

  const r = rows[0];
  return {
    total: r.total,
    withBio: r.withBio,
    withLinkedin: r.withLinkedin,
    withImage: r.withImage,
    withoutBio: r.total - r.withBio,
    withoutLinkedin: r.total - r.withLinkedin,
    withoutImage: r.total - r.withImage
  };
}

// Bidding trends: average bid amount per day
async function getBiddingTrends() {
  return query(
    `SELECT DATE(b.created_at) AS bid_date,
            COUNT(*) AS bid_count,
            ROUND(AVG(b.amount), 2) AS avg_amount,
            ROUND(MAX(b.amount), 2) AS max_amount
     FROM bids b
     GROUP BY bid_date
     ORDER BY bid_date ASC`
  );
}

// Top featured alumni: users who won the most slots
async function getTopFeaturedAlumni() {
  return query(
    `SELECT ap.first_name, ap.last_name, u.email, COUNT(fs.id) AS win_count
     FROM featured_slots fs
     INNER JOIN users u ON u.id = fs.winner_user_id
     LEFT JOIN alumni_profiles ap ON ap.user_id = fs.winner_user_id
     WHERE fs.status IN ('SCHEDULED', 'ACTIVE', 'CLOSED')
     GROUP BY fs.winner_user_id
     ORDER BY win_count DESC
     LIMIT 10`
  );
}

// Monthly active users based on login events
async function getMonthlyActiveUsers() {
  return query(
    `SELECT DATE_FORMAT(logged_in_at, '%Y-%m') AS month,
            COUNT(DISTINCT user_id) AS active_users
     FROM login_events
     GROUP BY month
     ORDER BY month ASC`
  );
}

// Employment timeline: how many alumni started jobs each year
async function getEmploymentTimeline() {
  return query(
    `SELECT YEAR(start_date) AS year, COUNT(*) AS count
     FROM employment_history
     GROUP BY year
     ORDER BY year ASC`
  );
}

// Summary stats for dashboard header
async function getDashboardSummary() {
  const [users, profiles, bids, featured] = await Promise.all([
    query('SELECT COUNT(*) AS count FROM users WHERE role = ?', ['alumnus']),
    query('SELECT COUNT(*) AS count FROM alumni_profiles'),
    query('SELECT COUNT(*) AS count FROM bids'),
    query("SELECT COUNT(*) AS count FROM featured_slots WHERE status IN ('ACTIVE', 'CLOSED')")
  ]);

  return {
    totalAlumni: users[0].count,
    totalProfiles: profiles[0].count,
    totalBids: bids[0].count,
    totalFeatured: featured[0].count
  };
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
      u.email,
      d.title AS degree_programme,
      YEAR(d.completion_date) AS graduation_year,
      eh.industry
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
  getSkillsGapAnalysis,
  getProfileCompleteness,
  getBiddingTrends,
  getTopFeaturedAlumni,
  getMonthlyActiveUsers,
  getEmploymentTimeline,
  getDashboardSummary,
  getAlumniWithFilters
};
