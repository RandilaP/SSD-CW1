const path = require('path');
const { ok, created } = require('../lib/response');
const profileModel = require('../models/profileModel');
const { sanitizeText, isValidUrl, isIsoDate } = require('../lib/validators');

function normalizeProfileItemBody(section, body) {
  if (section === 'employment') {
    const roleTitle = sanitizeText(body.role_title || body.designation);
    return {
      company_name: sanitizeText(body.company_name),
      role_title: roleTitle,
      start_date: body.start_date,
      end_date: body.end_date || null,
      industry: sanitizeText(body.industry || '') || null
    };
  }

  return {
    title: sanitizeText(body.title),
    source_url: sanitizeText(body.source_url),
    completion_date: body.completion_date,
    skills: body.skills || null
  };
}

function validateProfileItem(section, payload) {
  if (section === 'employment') {
    if (!payload.company_name || !payload.role_title || !isIsoDate(payload.start_date)) {
      throw Object.assign(new Error('company_name, role_title and valid start_date are required'), { status: 400 });
    }

    if (payload.end_date && !isIsoDate(payload.end_date)) {
      throw Object.assign(new Error('end_date must be a valid date'), { status: 400 });
    }

    if (payload.end_date && payload.end_date < payload.start_date) {
      throw Object.assign(new Error('end_date cannot be before start_date'), { status: 400 });
    }
    return;
  }

  if (!payload.title || !payload.source_url || !payload.completion_date) {
    throw Object.assign(new Error('title, source_url and completion_date are required'), { status: 400 });
  }

  if (!isValidUrl(payload.source_url)) {
    throw Object.assign(new Error('source_url must be a valid http/https URL'), { status: 400 });
  }

  if (!isIsoDate(payload.completion_date)) {
    throw Object.assign(new Error('completion_date must be a valid date'), { status: 400 });
  }
}

async function getMyProfile(req, res, next) {
  try {
    const profile = await profileModel.getProfileByUserId(req.user.userId);
    const [degrees, certifications, licences, shortCourses, employmentHistory] = await Promise.all([
      profileModel.listProfileItems('degrees', req.user.userId),
      profileModel.listProfileItems('certifications', req.user.userId),
      profileModel.listProfileItems('licences', req.user.userId),
      profileModel.listProfileItems('short_courses', req.user.userId),
      profileModel.listProfileItems('employment_history', req.user.userId)
    ]);

    return ok(res, {
      profile,
      degrees,
      certifications,
      licences,
      shortCourses,
      employmentHistory
    });
  } catch (error) {
    return next(error);
  }
}

async function upsertMyProfile(req, res, next) {
  try {
    if (req.body.linkedinUrl && !isValidUrl(req.body.linkedinUrl)) {
      throw Object.assign(new Error('linkedinUrl must be a valid http/https URL'), { status: 400 });
    }

    const id = await profileModel.upsertProfile(req.user.userId, req.body);
    return ok(res, { profileId: id }, 'Profile saved');
  } catch (error) {
    return next(error);
  }
}

async function uploadProfileImage(req, res, next) {
  try {
    if (!req.file) {
      throw Object.assign(new Error('Image file is required'), { status: 400 });
    }

    const relativePath = path.join('uploads', req.file.filename).replaceAll('\\', '/');
    await profileModel.upsertProfile(req.user.userId, { profileImageUrl: relativePath });
    return ok(res, { profileImageUrl: relativePath }, 'Profile image uploaded');
  } catch (error) {
    return next(error);
  }
}

async function deleteProfileImage(req, res, next) {
  try {
    await profileModel.upsertProfile(req.user.userId, { profileImageUrl: null });
    return ok(res, null, 'Profile image removed');
  } catch (error) {
    return next(error);
  }
}

async function addDegree(req, res, next) {
  try {
    const payload = normalizeProfileItemBody('degree', req.body);
    validateProfileItem('degree', payload);
    const id = await profileModel.addProfileItem('degrees', req.user.userId, payload);
    return created(res, { id }, 'Degree added');
  } catch (error) {
    return next(error);
  }
}

async function addCertification(req, res, next) {
  try {
    const payload = normalizeProfileItemBody('certification', req.body);
    validateProfileItem('certification', payload);
    const id = await profileModel.addProfileItem('certifications', req.user.userId, payload);
    return created(res, { id }, 'Certification added');
  } catch (error) {
    return next(error);
  }
}

async function addLicence(req, res, next) {
  try {
    const payload = normalizeProfileItemBody('licence', req.body);
    validateProfileItem('licence', payload);
    const id = await profileModel.addProfileItem('licences', req.user.userId, payload);
    return created(res, { id }, 'Licence added');
  } catch (error) {
    return next(error);
  }
}

async function addShortCourse(req, res, next) {
  try {
    const payload = normalizeProfileItemBody('short-course', req.body);
    validateProfileItem('short-course', payload);
    const id = await profileModel.addProfileItem('short_courses', req.user.userId, payload);
    return created(res, { id }, 'Short course added');
  } catch (error) {
    return next(error);
  }
}

async function addEmployment(req, res, next) {
  try {
    const payload = normalizeProfileItemBody('employment', req.body);
    validateProfileItem('employment', payload);
    const id = await profileModel.addProfileItem('employment_history', req.user.userId, payload);
    return created(res, { id }, 'Employment record added');
  } catch (error) {
    return next(error);
  }
}

async function editProfileItem(req, res, next) {
  try {
    const itemId = Number(req.params.itemId);
    const section = req.params.section;
    const tableMap = {
      degrees: 'degrees',
      certifications: 'certifications',
      licences: 'licences',
      'short-courses': 'short_courses',
      employment: 'employment_history'
    };

    const tableName = tableMap[section];
    if (!tableName || !itemId) {
      throw Object.assign(new Error('Invalid section or itemId'), { status: 400 });
    }

    const payload = normalizeProfileItemBody(section === 'employment' ? 'employment' : section, req.body);
    validateProfileItem(section === 'employment' ? 'employment' : section, payload);

    const updated = await profileModel.updateProfileItem(tableName, req.user.userId, itemId, payload);
    if (!updated) {
      throw Object.assign(new Error('Profile item not found'), { status: 404 });
    }

    return ok(res, { itemId }, 'Profile item updated');
  } catch (error) {
    return next(error);
  }
}

async function deleteProfileItem(req, res, next) {
  try {
    const itemId = Number(req.params.itemId);
    const tableMap = {
      degrees: 'degrees',
      certifications: 'certifications',
      licences: 'licences',
      'short-courses': 'short_courses',
      employment: 'employment_history'
    };

    const tableName = tableMap[req.params.section];
    if (!tableName || !itemId) {
      throw Object.assign(new Error('Invalid section or itemId'), { status: 400 });
    }

    const removed = await profileModel.deleteProfileItem(tableName, req.user.userId, itemId);
    if (!removed) {
      throw Object.assign(new Error('Profile item not found'), { status: 404 });
    }

    return ok(res, { itemId }, 'Profile item deleted');
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  getMyProfile,
  upsertMyProfile,
  uploadProfileImage,
  deleteProfileImage,
  addDegree,
  addCertification,
  addLicence,
  addShortCourse,
  addEmployment,
  editProfileItem,
  deleteProfileItem
};
