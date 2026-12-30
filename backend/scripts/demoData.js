// Seeded pseudo-random generator so mock data is stable across reloads
export function mulberry32(seed) {
  return function () {
    let t = (seed += 0x6d2b79f5)
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export const rand = (seed = 42) => mulberry32(seed)

export const pick = (rnd, arr) => arr[Math.floor(rnd() * arr.length)]
export const randInt = (rnd, min, max) => Math.floor(rnd() * (max - min + 1)) + min
export const uid = (prefix, n) => `${prefix}${String(n).padStart(3, '0')}`

export const COLLEGE = {
  name: 'Dr. N.G.P. Arts and Science College',
  shortName: 'Dr. NGP ASC',
  location: 'Coimbatore, Tamil Nadu',
  latitude: 11.0248,
  longitude: 76.9373,
  radius: 250,
}

const FIRST_M = ['Aarav','Vikram','Rahul','Karthik','Arun','Sanjay','Prakash','Vijay','Arun','Manoj','Ramesh','Suresh','Deepak','Naveen','Hariharan','Balaji','Ganesh','Kumar','Vignesh','Pradeep','Ajith','Surya','Dinesh','Gokul','Harish','Jagadesh','Kathir','Lokesh','Madhavan','Mukesh','Nithin','Pawan','Rajesh','Saravanan','Sathish','Sekar','Shyam','Tamil','Umesh','Varun','Yogesh','Adithya','Bharath','Chandran','Damu','Ilango','Jagan','Kalyan','Mohan','Nikhil']
const FIRST_F = ['Ananya','Priya','Divya','Sneha','Kavya','Meena','Ramya','Swathi','Nithya','Lakshmi','Shalini','Deepika','Harini','Janani','Keerthana','Madhuri','Nandhini','Pooja','Rithika','Saranya','Subha','Vaishnavi','Yamuna','Arthi','Bhavani','Chitra','Dhanushya','Gayathri','Indira','Jothi','Kala','Malar','Nila','Preethi','Rekha','Sangeetha','Sowmiya','Uma','Vidya','Anitha']
const LAST = ['Sharma','Kumar','Nair','Menon','Iyer','Pillai','Rao','Reddy','Murugan','Selvam','Krishnan','Balakrishnan','Subramanian','Venkatesan','Rajendran','Ganesan','Anand','Babu','Chandran','Das','Fernandes','Gopal','Joshi','Kulkarni','Mani','Mohan','Patel','Prasad','Rajan','Shetty','Sundaram','Vasanth','Vincent','Yusuf']

export const DEPARTMENTS_SEED = [
  { name: 'Computer Science', code: 'CS' },
  { name: 'Information Technology', code: 'IT' },
  { name: 'Electronics & Communication', code: 'ECE' },
  { name: 'Business Administration', code: 'BBA' },
  { name: 'Commerce', code: 'COM' },
]

export function generateMockData() {
  const rnd = mulberry32(20260101)

  // Departments
  const hodNames = ['Dr. R. Krishnan','Dr. S. Vasanthi','Dr. P. Muralidharan','Dr. K. Sumathi','Dr. V. Ramesh']
  const departments = DEPARTMENTS_SEED.map((d, i) => ({
    id: `dept-${i + 1}`,
    ...d,
    hod: hodNames[i],
    email: `${d.code.toLowerCase()}@drngpasc.ac.in`,
    createdAt: '2024-06-01',
  }))

  // Faculty
  const designations = ['Assistant Professor','Associate Professor','Professor','Head of Department']
  const faculty = Array.from({ length: 10 }, (_, i) => {
    const gender = rnd() > 0.5 ? 'M' : 'F'
    const name = `${pick(rnd, gender === 'M' ? FIRST_M : FIRST_F)} ${pick(rnd, LAST)}`
    const dept = departments[i % 5]
    return {
      id: `fac-${i + 1}`,
      employeeId: `FAC${1001 + i}`,
      name,
      email: `${name.split(' ')[0].toLowerCase()}.${i + 1}@drngpasc.ac.in`,
      phone: `+91 9${randInt(rnd, 100000000, 999999999)}`,
      gender,
      designation: designations[i % 4],
      departmentId: dept.id,
      qualification: pick(rnd, ['M.E.', 'Ph.D.', 'M.Tech', 'M.Sc., M.Phil.', 'MBA, M.Phil.']),
      experience: randInt(rnd, 2, 22),
      joinDate: `20${randInt(rnd, 15, 24)}-06-01`,
      status: 'active',
      classIds: [],
      subjectIds: [],
    }
  })

  // Classes: 10 classes across departments
  const classes = Array.from({ length: 10 }, (_, i) => {
    const dept = departments[i % 5]
    const year = i < 5 ? 2 : 3
    const sections = ['A', 'B']
    return {
      id: `cls-${i + 1}`,
      name: `${dept.code} ${year}${sections[Math.floor(i / 5)]}`,
      departmentId: dept.id,
      academicYear: '2025-2026',
      semester: year * 2 - (i % 2 ? 0 : 1) + (i % 2 ? 1 : 0),
      section: sections[Math.floor(i / 5)],
      classTeacherId: faculty[i].id,
      room: `${dept.code}-${randInt(rnd, 101, 305)}`,
      createdAt: '2025-06-01',
    }
  })
  faculty.forEach((f, i) => { f.classIds.push(classes[i].id) })

  // Subjects: 15
  const subjectNames = [
    ['Data Structures','CS101'],['Operating Systems','CS201'],['Database Management','CS202'],
    ['Web Technologies','IT301'],['Software Engineering','CS301'],['Computer Networks','CS303'],
    ['Digital Electronics','EC201'],['Microprocessors','EC302'],['Data Mining','IT305'],
    ['Organizational Behaviour','BA101'],['Marketing Management','BA201'],['Financial Accounting','COM101'],
    ['Corporate Finance','COM201'],['Business Analytics','BA305'],['Machine Learning','CS401'],
  ]
  const subjects = subjectNames.map((s, i) => {
    const dept = departments[i % 5]
    const cls = classes.filter((c) => c.departmentId === dept.id)
    return {
      id: `sub-${i + 1}`,
      code: s[1],
      name: s[0],
      departmentId: dept.id,
      classIds: (cls.length ? [cls[0].id, cls[cls.length - 1].id] : [classes[0].id]).filter((v, idx, a) => a.indexOf(v) === idx),
      facultyId: faculty[i % 10].id,
      semester: randInt(rnd, 3, 6),
      credits: randInt(rnd, 3, 4),
      hoursPerWeek: randInt(rnd, 3, 5),
    }
  })
  subjects.forEach((s) => {
    const f = faculty.find((x) => x.id === s.facultyId)
    if (f && !f.subjectIds.includes(s.id)) f.subjectIds.push(s.id)
  })

  // Students: 100
  const students = Array.from({ length: 100 }, (_, i) => {
    const cls = classes[i % 10]
    const dept = departments.find((d) => d.id === cls.departmentId)
    const gender = rnd() > 0.5 ? 'M' : 'F'
    const first = pick(rnd, gender === 'M' ? FIRST_M : FIRST_F)
    const name = `${first} ${pick(rnd, LAST)}`
    return {
      id: `stu-${i + 1}`,
      studentId: `NGP${dept.code}${String(2023 + Math.floor(i / 50)).padStart(2, '0')}${String(i + 1).padStart(3, '0')}`,
      rollNumber: `${cls.name.replace(' ', '')}-${String(Math.floor(i / 10) + 1).padStart(2, '0')}`,
      name,
      email: `${first.toLowerCase()}.${i + 1}@drngpasc.ac.in`,
      phone: `+91 8${randInt(rnd, 100000000, 999999999)}`,
      gender,
      departmentId: dept.id,
      classId: cls.id,
      academicYear: '2025-2026',
      parentId: null,
      status: rnd() > 0.06 ? 'active' : 'inactive',
      dob: `${2003 + Math.floor(i / 60)}-${String(randInt(rnd, 1, 12)).padStart(2, '0')}-${String(randInt(rnd, 1, 28)).padStart(2, '0')}`,
      address: `${randInt(rnd, 1, 99)} ${pick(rnd, ['Gandhi Nagar','RS Puram','Peelamedu','Saibaba Colony','Kuniyamuthari'])}, Coimbatore`,
    }
  })

  // Parents: 20 (each linked to one student)
  const parents = Array.from({ length: 20 }, (_, i) => {
    const gender = rnd() > 0.35 ? 'M' : 'F'
    const name = `${gender === 'M' ? 'Mr.' : 'Mrs.'} ${pick(rnd, gender === 'M' ? FIRST_M : FIRST_F)} ${pick(rnd, LAST)}`
    return {
      id: `par-${i + 1}`,
      name,
      email: `parent${i + 1}@example.com`,
      phone: `+91 7${randInt(rnd, 100000000, 999999999)}`,
      occupation: pick(rnd, ['Business','Teacher','Engineer','Farmer','Government Service','Nurse','Accountant']),
      address: `${randInt(rnd, 1, 99)} ${pick(rnd, ['Gandhi Nagar','RS Puram','Peelamedu','Saibaba Colony'])}, Coimbatore`,
      childrenIds: [],
      status: 'active',
    }
  })
  students.slice(0,20).forEach((s, i) => {
    const p = parents[i]
    s.parentId = p.id
    p.childrenIds.push(s.id)
  })

  // Attendance: last 45 weekdays, per class per day
  const attendance = []
  const today = new Date()
  let recId = 1
  for (let dayOffset = 45; dayOffset >= 0; dayOffset--) {
    const d = new Date(today)
    d.setDate(d.getDate() - dayOffset)
    const dow = d.getDay()
    if (dow === 0 || dow === 6) continue
    const dateStr = d.toISOString().slice(0, 10)
    classes.forEach((cls, ci) => {
      const clsStudents = students.filter((s) => s.classId === cls.id)
      const dailyRate = 0.72 + rnd() * 0.25
      clsStudents.forEach((stu) => {
        const present = rnd() < dailyRate
        attendance.push({
          id: `att-${recId++}`,
          studentId: stu.id,
          classId: cls.id,
          date: dateStr,
          hour: randInt(rnd, 1, 4),
          status: present ? 'present' : 'absent',
          method: present ? 'qr' : 'manual',
          markedBy: faculty[ci].id,
          subjectId: subjects.filter((s) => s.classIds.includes(cls.id))[(dayOffset + ci) % subjects.filter((s) => s.classIds.includes(cls.id)).length]?.id || 'sub-1',
        })
      })
    })
  }

  // QR sessions
  const sessions = Array.from({ length: 24 }, (_, i) => {
    const dayOffset = Math.floor(i / 4)
    const d = new Date(today)
    d.setDate(d.getDate() - dayOffset)
    const cls = classes[i % 10]
    const clsSubs = subjects.filter((s) => s.classIds.includes(cls.id))
    return {
      id: `ses-${i + 1}`,
      code: `AX-${d.toISOString().slice(2, 10).replace(/-/g, '')}-${randInt(rnd, 1000, 9999)}`,
      classId: cls.id,
      subjectId: (clsSubs[0] || subjects[0]).id,
      facultyId: cls.classTeacherId,
      date: d.toISOString().slice(0, 10),
      startTime: `${String(randInt(rnd, 9, 15)).padStart(2, '0')}:${pick(rnd, ['00', '15', '30', '45'])}`,
      durationMinutes: 15,
      geofenceRadius: randInt(rnd, 100, 300),
      status: 'closed',
      totalStudents: students.filter((s) => s.classId === cls.id).length,
      presentCount: 0,
    }
  })

  sessions.forEach(s=>{s.presentCount=attendance.filter(r=>r.classId===s.classId && r.date===s.date && r.subjectId===s.subjectId && r.status==='present').length})
  students[0].status='active'
  // Notifications
  const notifTemplates = [
    { title: 'Low attendance warning', body: 'Your attendance in Database Management has dropped below 75%. Please attend upcoming classes.', audience: 'student', type: 'warning' },
    { title: 'QR session started', body: 'Attendance session for Web Technologies is live. Scan the QR before it expires.', audience: 'student', type: 'info' },
    { title: 'Staff meeting scheduled', body: 'All faculty are requested to attend the monthly review meeting on Friday, 3:00 PM.', audience: 'faculty', type: 'info' },
    { title: 'Attendance report published', body: 'November monthly attendance reports are now available in Reports & Analytics.', audience: 'admin', type: 'success' },
    { title: 'Child absent today', body: 'was marked absent for Operating Systems today. Please contact the class mentor.', audience: 'parent', type: 'warning' },
    { title: 'Parent-teacher meeting', body: 'PTM for final-year students is scheduled this Saturday, 10:00 AM at the main auditorium.', audience: 'parent', type: 'info' },
    { title: 'Holiday announcement', body: 'The college will remain closed on Monday due to the regional festival.', audience: 'all', type: 'info' },
    { title: 'Attendance regularized', body: 'Your absence on has been regularized after document verification.', audience: 'student', type: 'success' },
  ]
  const notifications = []
  let nid = 1
  ;['admin', 'faculty', 'student', 'parent'].forEach((role) => {
    for (let i = 0; i < 8; i++) {
      const t = notifTemplates[(i + (role === 'admin' ? 3 : role === 'faculty' ? 2 : role === 'parent' ? 4 : 0)) % notifTemplates.length]
      const d = new Date(today)
      d.setDate(d.getDate() - Math.floor(i / 3))
      d.setHours(randInt(rnd, 8, 18), randInt(rnd, 0, 59))
      notifications.push({
        id: `not-${nid++}`,
        audience: t.audience,
        role,
        type: t.type,
        title: t.title,
        body: t.body,
        date: d.toISOString(),
        read: i > 3,
        sentBy: 'Administration',
      })
    }
  })

  // Geofencing settings
  const geofence = {
    ...COLLEGE,
    enabled: true,
    strictMode: false,
  }

  return { departments, faculty, classes, subjects, students, parents, attendance, sessions, notifications, geofence }
}
