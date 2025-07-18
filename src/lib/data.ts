export const userStats = {
    balance: 150.75,
    totalOrders: 42,
    referralIncome: 25.50
};

export const recentOrders = [
    { code: '#TTB-8435', service: 'Followers', link: 'https://tiktok.com/@user/video/123', status: 'Completed', amount: 25.00 },
    { code: '#TTB-8434', service: 'Likes', link: 'https://tiktok.com/@user/video/456', status: 'Processing', amount: 10.50 },
    { code: '#TTB-8432', service: 'Views', link: 'https://tiktok.com/@user/video/789', status: 'Completed', amount: 5.00 },
    { code: '#TTB-8431', service: 'Followers', link: 'https://tiktok.com/@user/video/101', status: 'Rejected', amount: 15.00 },
];

export const orderHistory = [
    ...recentOrders,
    { code: '#TTB-8430', date: '2024-05-10', service: 'Comments', link: 'https://tiktok.com/@user/video/212', status: 'Completed', amount: 20.00 },
    { code: '#TTB-8429', date: '2024-05-09', service: 'Likes', link: 'https://tiktok.com/@user/video/313', status: 'Completed', amount: 5.25 },
    { code: '#TTB-8428', date: '2024-05-08', service: 'Followers', link: 'https://tiktok.com/@user/video/414', status: 'Pending', amount: 50.00 },
    { code: '#TTB-8425', date: '2024-05-05', service: 'Views', link: 'https://tiktok.com/@user/video/515', status: 'Completed', amount: 1.00 },
];

export const userReferral = {
    link: "https://tiktokbanglaboost.com/?ref=123456",
    totalIncome: 75.80,
    incomePerClick: 0.05,
};

export const referralHistory = [
    { id: 1, date: '2024-05-15', userId: 'USR-987', action: 'User Signup', income: 5.00 },
    { id: 2, date: '2024-05-14', userId: 'USR-986', action: 'First Deposit', income: 10.00 },
    { id: 3, date: '2024-05-12', userId: 'USR-985', action: 'User Signup', income: 5.00 },
    { id: 4, date: '2024-05-11', userId: 'USR-984', action: 'User Signup', income: 5.00 },
];
