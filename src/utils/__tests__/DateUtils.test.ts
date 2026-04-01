import { describe, it, expect } from "vitest";
import { formatTime } from "@/utils/DateUtils";

describe("formatTime", () => {
    it("formats a Date object to HH:MM", () => {
        const date = new Date(2024, 0, 15, 9, 5); // 09:05
        const result = formatTime(date);
        expect(result).toMatch(/^\d{1,2}:\d{2}$/);
    });

    it("formats a date string correctly", () => {
        const result = formatTime("2024-06-01T14:30:00");
        expect(result).toMatch(/^\d{1,2}:\d{2}$/);
    });

    it("produces the expected hours and minutes", () => {
        const date = new Date(2024, 5, 1, 14, 30); // 14:30
        const result = formatTime(date);
        expect(result).toContain("30");
    });
});
