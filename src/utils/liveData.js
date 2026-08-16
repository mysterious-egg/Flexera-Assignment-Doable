// Illustrative school-level assessment signals for the DOABLE product prototype.
// These are demo values, intentionally separate from the historical ASER dataset.

export const demoSchoolSignals = [
    { id: 'sch-001', name: 'Govt. Senior Secondary School, Jaipur', studentsAssessed: 48, reading: 34, arithmetic: 38 },
    { id: 'sch-002', name: 'Govt. Upper Primary School, Ajmer', studentsAssessed: 41, reading: 62, arithmetic: 58 },
    { id: 'sch-003', name: 'Govt. Middle School, Kota', studentsAssessed: 37, reading: 41, arithmetic: 35 },
    { id: 'sch-004', name: 'Govt. Secondary School, Alwar', studentsAssessed: 55, reading: 71, arithmetic: 66 },
    { id: 'sch-005', name: 'Govt. Upper Primary School, Bikaner', studentsAssessed: 29, reading: 46, arithmetic: 52 },
    { id: 'sch-006', name: 'Govt. Middle School, Jodhpur', studentsAssessed: 44, reading: 39, arithmetic: 32 },
    { id: 'sch-007', name: 'Govt. Secondary School, Udaipur', studentsAssessed: 52, reading: 67, arithmetic: 61 },
    { id: 'sch-008', name: 'Govt. Upper Primary School, Bharatpur', studentsAssessed: 33, reading: 54, arithmetic: 43 },
]

export function getRiskStatus(reading, arithmetic) {
    if (reading < 40 || arithmetic < 40) return 'critical'
    if (reading < 60 || arithmetic < 60) return 'watch'
    return 'stable'
}

export function enrichSchoolSignals(schools = demoSchoolSignals) {
    return schools.map((school) => {
        const combinedScore = Number(((school.reading + school.arithmetic) / 2).toFixed(1))
        return {
            ...school,
            combinedScore,
            riskStatus: getRiskStatus(school.reading, school.arithmetic),
        }
    })
}

export function getLiveSignalSummary(schools = demoSchoolSignals) {
    const enriched = enrichSchoolSignals(schools)
    const totalStudents = enriched.reduce((sum, school) => sum + school.studentsAssessed, 0)
    const avgReading = enriched.reduce((sum, school) => sum + school.reading, 0) / enriched.length
    const avgArithmetic = enriched.reduce((sum, school) => sum + school.arithmetic, 0) / enriched.length

    return {
        schoolsAssessed: enriched.length,
        studentsAssessed: totalStudents,
        avgReading: Number(avgReading.toFixed(1)),
        avgArithmetic: Number(avgArithmetic.toFixed(1)),
        criticalSchools: enriched.filter((school) => school.riskStatus === 'critical').length,
    }
}

export function getPrioritySchools(schools = demoSchoolSignals, limit = 3) {
    return enrichSchoolSignals(schools)
        .sort((a, b) => a.combinedScore - b.combinedScore)
        .slice(0, limit)
}
