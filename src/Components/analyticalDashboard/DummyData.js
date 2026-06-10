


// --- ALL CONSTANTS FIRST ---
const firstNames = ["Arpan", "Sarah", "Rahul", "Emily", "Michael", "Priya", "John", "Jane", "Alex", "Laura"];
const lastNames = ["Vijay", "Jenkins", "Sharma", "Chen", "Ross", "Patel", "Doe", "Smith", "Johnson", "Williams"];
const locations = ["Kota, IN", "New York, US", "London, UK", "Sydney, AU", "Toronto, CA"];
const devices = ["Windows PC", "MacBook Pro", "iPhone 14", "Android Samsung", "iPad Air"];
const roles = ["Student", "Creator", "Professional"];

// Helper to generate an array of the last N days
const generateDates = (days) => {
    const result = [];
    const today = new Date();
    for (let i = days - 1; i >= 0; i--) {
        const d = new Date(today);
        d.setDate(today.getDate() - i);
        result.push(`${d.getDate()} ${d.toLocaleString("default", { month: "short" })}`);
    }
    return result;
};

// Helper to generate an array of the last N weeks
const generateWeeklyDates = (weeks) => {
    const result = [];
    const today = new Date();
    for (let i = weeks - 1; i >= 0; i--) {
        const d = new Date(today);
        d.setDate(today.getDate() - (i * 7));
        result.push(`${d.getDate()} ${d.toLocaleString("default", { month: "short" })}`);
    }
    return result;
};

export const dummyAnalytics = {
    // 30 days of data for Overview
    dates: generateDates(30),
    logins: Array.from({ length: 30 }, () => Math.floor(Math.random() * 700) + 100),
    coursePoints: Array.from({ length: 30 }, () => Math.floor(Math.random() * 2500) + 500),

    // Top Performers
    topPerformers: [
        { name: "Arpan Vijay", points: 12450 },
        { name: "Sarah Jenkins", points: 11200 },
        { name: "Rahul Sharma", points: 9850 },
        { name: "Emily Chen", points: 8900 },
        { name: "Michael Ross", points: 7600 },
        { name: "Priya Patel", points: 7450 },
        { name: "James Wilson", points: 7200 },
        { name: "Ananya Gupta", points: 6980 },
        { name: "Chris Martinez", points: 6750 },
        { name: "Neha Kapoor", points: 6600 },
        { name: "David Kim", points: 6420 },
        { name: "Sneha Iyer", points: 6300 },
        { name: "Lucas Brown", points: 6150 },
        { name: "Divya Menon", points: 5980 },
        { name: "Ethan Clark", points: 5820 },
        { name: "Pooja Nair", points: 5700 },
        { name: "Noah Thompson", points: 5550 },
        { name: "Riya Desai", points: 5400 },
        { name: "Oliver White", points: 5250 },
        { name: "Kavya Reddy", points: 5100 },
        { name: "Liam Harris", points: 4980 },
        { name: "Tanvi Shah", points: 4850 },
        { name: "Mason Lee", points: 4720 },
        { name: "Shreya Joshi", points: 4600 },
        { name: "Aiden Walker", points: 4480 },
        { name: "Nidhi Verma", points: 4360 },
        { name: "Jackson Hall", points: 4240 },
        { name: "Meera Pillai", points: 4120 },
        { name: "Sebastian Young", points: 4000 },
        { name: "Aisha Bhat", points: 3890 },
        { name: "Carter Adams", points: 3780 },
        { name: "Simran Kaur", points: 3670 },
        { name: "Logan Nelson", points: 3560 },
        { name: "Deepika Rao", points: 3450 },
        { name: "Elijah Carter", points: 3340 },
        { name: "Ishaan Malik", points: 3230 },
        { name: "Mia Robinson", points: 3120 },
        { name: "Arjun Nambiar", points: 3010 },
        { name: "Zoe Mitchell", points: 2900 },
        { name: "Vikram Sinha", points: 2800 },
        { name: "Chloe Perez", points: 2700 },
        { name: "Rohit Tiwari", points: 2600 },
        { name: "Lily Turner", points: 2500 },
        { name: "Karan Mehta", points: 2400 },
        { name: "Ella Scott", points: 2300 },
        { name: "Siddharth Das", points: 2200 },
        { name: "Avery Green", points: 2100 },
        { name: "Manisha Pandey", points: 2000 },
        { name: "Henry Baker", points: 1900 },
        { name: "Swati Saxena", points: 1800 },
        { name: "Ryan Evans", points: 1700 },
        { name: "Pallavi Dubey", points: 1600 },
        { name: "Nathan Morris", points: 1500 },
    ],

    // 12 Months of User Growth
    months: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
    userGrowth: [1200, 1450, 1800, 2100, 2600, 3100, 3900, 4800, 5600, 6800, 8100, 9500],

    // 24 WEEKS OF DATA FOR IMPACT OVERVIEW
    weeklyDates: generateWeeklyDates(24),
    userGrowthWeekly: Array.from({ length: 24 }, (_, i) => 50000 + (i * 1500) + Math.floor(Math.random() * 1000)),
    wauWeekly: Array.from({ length: 24 }, (_, i) => 12000 + (i * 300) + Math.floor(Math.random() * 2500) - 500),

    // LEARNER ANALYTICS DATA
    weeklyPoints: Array.from({ length: 24 }, (_, i) => 15000 + (i * 1200) + Math.floor(Math.random() * 5000) - 2000),

    // MASSIVE DUMMY DATA FOR PRESENTATION TABLES
    courseProgressData: Array.from({ length: 50 }, (_, i) => ({
        id: i + 1,
        courseName: ["Advanced React Patterns", "UI/UX Fundamentals", "Fullstack Node.js", "CSS Grid & Flexbox", "System Design Prep", "GraphQL APIs", "DevOps Basics"][Math.floor(Math.random() * 7)],
        learnerName: `${firstNames[Math.floor(Math.random() * firstNames.length)]} ${lastNames[Math.floor(Math.random() * lastNames.length)]}`,
        totalHours: +(Math.random() * 80 + 5).toFixed(1),
        pointsEarned: Math.floor(Math.random() * 1500) + 100,
        totalPoints: 1500,
        receivedPercentage: Math.floor(Math.random() * 100),
    })),

    learnerAssessmentData: Array.from({ length: 50 }, (_, i) => {
        const totalQs = [10, 15, 20, 25, 30][Math.floor(Math.random() * 5)];
        const correctQs = Math.floor(Math.random() * totalQs) + 1;
        const percentage = Math.round((correctQs / totalQs) * 100);
        return {
            id: i + 1,
            courseName: ["Advanced React", "Node.js Basics", "UI/UX Design", "System Design", "AWS Deployment"][Math.floor(Math.random() * 5)],
            testName: ["Hooks Deep Dive", "API Routing", "Color Theory", "Load Balancing", "Docker Containers"][Math.floor(Math.random() * 5)],
            learnerName: `${firstNames[Math.floor(Math.random() * firstNames.length)]} ${lastNames[Math.floor(Math.random() * lastNames.length)]}`,
            learnerClass: Math.floor(Math.random() * 4) + 9,
            attempts: Math.floor(Math.random() * 3) + 1,
            result: percentage >= 50 ? "Pass" : "Fail",
            totalQuestions: totalQs,
            correctAnswers: correctQs,
            totalMarks: totalQs * 5,
            marksGained: correctQs * 5,
            receivedPercentage: percentage,
            completionTime: Math.floor(Math.random() * 45) + 10,
        };
    }),
};

// --- DYNAMIC DRILL-DOWN DATA GENERATOR ---
export const generateDetailedDrilldown = (date, count, context = "logins") => {
    const limit = Math.min(count, 100);
    return Array.from({ length: limit }, (_, i) => {
        const fName = firstNames[Math.floor(Math.random() * firstNames.length)];
        const lName = lastNames[Math.floor(Math.random() * lastNames.length)];

        return {
            id: `USR-${Math.floor(Math.random() * 9000) + 1000}`,
            name: `${fName} ${lName}`,
            email: `${fName.toLowerCase()}.${lName.toLowerCase()}@example.com`,
            role: roles[Math.floor(Math.random() * roles.length)],
            location: locations[Math.floor(Math.random() * locations.length)],
            device: devices[Math.floor(Math.random() * devices.length)],
            time: `${date} - ${Math.floor(Math.random() * 12 + 1)}:${Math.floor(Math.random() * 50 + 10)} ${Math.random() > 0.5 ? 'AM' : 'PM'}`,
            status: Math.random() > 0.1 ? "Success" : "Failed",
            metricValue: context === "points" ? Math.floor(Math.random() * 500) + 50 : 1,
        };
    });
};