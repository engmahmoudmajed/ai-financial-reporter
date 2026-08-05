function formatDate(date: Date): string {
    const yyyy = date.getFullYear();
    const mm = String(date.getMonth() + 1).padStart(2, "0");
    const dd = String(date.getDate()).padStart(2, "0");

    return `${yyyy}-${mm}-${dd}`;
}

function getDateNDaysAgo(days: number): string {
    const date = new Date();
    date.setDate(date.getDate() - days);

    return formatDate(date);
}

export const dates: {
    startDate: string;
    endDate: string;
} = {
    startDate: getDateNDaysAgo(3), // Increase/decrease for more or less historical data
    endDate: getDateNDaysAgo(1), // Keep as yesterday
};