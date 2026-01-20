/**
 * Formats an ISO date string to DD/MM/YYYY | HH:MM:SS format
 * @param {string} isoDateString - ISO format date string (e.g., "2025-11-13T12:21:08.000Z")
 * @returns {string} Formatted date string (e.g., "13/11/2025 | 12:21:08")
 */
export const FormatDate = (isoDateString) => {
    if (!isoDateString) return "—";

    try {
        const date = new Date(isoDateString);

        // Check if date is valid
        if (isNaN(date.getTime())) return "—";

        // Extract date components
        const day = String(date.getDate()).padStart(2, '0');
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const year = date.getFullYear();

        // Extract time components
        const hours = String(date.getHours()).padStart(2, '0');
        const minutes = String(date.getMinutes()).padStart(2, '0');
        const seconds = String(date.getSeconds()).padStart(2, '0');

        return `${day}-${month}-${year}  |  ${hours}:${minutes}:${seconds}`;
    } catch (error) {
        return "—";
    }
};

export default FormatDate;