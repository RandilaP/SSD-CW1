const { ok } = require('../lib/response');
const analyticsModel = require('../models/analyticsModel');

async function getDashboardData(req, res, next) {
  try {
    const filters = {
      programme: req.query.programme || null,
      year: req.query.year || null
    };

    const [
      summary,
      qualifications,
      registrations,
      employment,
      commonJobTitles,
      topEmployers,
      skillsGap,
      profileCompleteness,
      biddingTrends,
      topFeatured,
      monthlyActive,
      employmentTimeline,
      geographical
    ] = await Promise.all([
      analyticsModel.getDashboardSummary(filters),
      analyticsModel.getQualificationDistribution(filters),
      analyticsModel.getRegistrationTrends(filters),
      analyticsModel.getEmploymentBySector(filters),
      analyticsModel.getCommonJobTitles(filters),
      analyticsModel.getTopEmployers(filters),
      analyticsModel.getSkillsGapAnalysis(filters),
      analyticsModel.getProfileCompleteness(filters),
      analyticsModel.getBiddingTrends(filters),
      analyticsModel.getTopFeaturedAlumni(filters),
      analyticsModel.getMonthlyActiveUsers(filters),
      analyticsModel.getEmploymentTimeline(filters),
      analyticsModel.getGeographicalDistribution(filters)
    ]);

    return ok(res, {
      summary,
      qualifications,
      registrations,
      employment,
      commonJobTitles,
      topEmployers,
      skillsGap,
      profileCompleteness,
      biddingTrends,
      topFeatured,
      monthlyActive,
      employmentTimeline,
      geographical
    });
  } catch (error) {
    return next(error);
  }
}

async function getQualifications(req, res, next) {
  try {
    const data = await analyticsModel.getQualificationDistribution();
    return ok(res, data);
  } catch (error) {
    return next(error);
  }
}

async function getSkillsGap(req, res, next) {
  try {
    const data = await analyticsModel.getSkillsGapAnalysis();
    return ok(res, data);
  } catch (error) {
    return next(error);
  }
}

async function getEmployment(req, res, next) {
  try {
    const data = await analyticsModel.getEmploymentBySector();
    return ok(res, data);
  } catch (error) {
    return next(error);
  }
}

async function getExportData(req, res, next) {
  try {
    const type = req.params.type;
    let data;
    let filename;

    switch (type) {
      case 'qualifications':
        data = await analyticsModel.getQualificationDistribution();
        filename = 'qualifications';
        break;
      case 'employment':
        data = await analyticsModel.getEmploymentBySector();
        filename = 'employment';
        break;
      case 'registrations':
        data = await analyticsModel.getRegistrationTrends();
        filename = 'registrations';
        break;
      case 'skills-gap':
        data = await analyticsModel.getSkillsGapAnalysis();
        filename = 'skills-gap';
        break;
      case 'bidding':
        data = await analyticsModel.getBiddingTrends();
        filename = 'bidding-trends';
        break;
      default:
        throw Object.assign(new Error('Invalid export type'), { status: 400 });
    }

    // Convert to CSV
    const rows = Array.isArray(data) ? data : [data];
    if (rows.length === 0) {
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', `attachment; filename="${filename}.csv"`);
      return res.send('No data available');
    }

    const headers = Object.keys(rows[0]);
    const csvLines = [headers.join(',')];

    for (const row of rows) {
      const values = headers.map(h => {
        let val = row[h];
        if (val === null || val === undefined) val = '';
        val = String(val).replace(/"/g, '""');
        if (val.includes(',') || val.includes('"') || val.includes('\n')) {
          val = `"${val}"`;
        }
        return val;
      });
      csvLines.push(values.join(','));
    }

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}.csv"`);
    return res.send(csvLines.join('\n'));
  } catch (error) {
    return next(error);
  }
}

async function getAlumniDirectory(req, res, next) {
  try {
    const { programme, year, industry } = req.query;
    const alumni = await analyticsModel.getAlumniWithFilters({ programme, year, industry });
    return ok(res, alumni);
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  getDashboardData,
  getQualifications,
  getSkillsGap,
  getEmployment,
  getExportData,
  getAlumniDirectory
};
