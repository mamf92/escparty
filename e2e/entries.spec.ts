import { expect, test } from "@playwright/test";

test("personal entry ratings are private, sortable and persistent", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "Explore contest entries" }).click();
    await expect(page.getByRole("heading", { name: "Contest entries" })).toBeVisible();
    const rating = page.getByRole("spinbutton", { name: "Rating for Norway" });
    await rating.focus();
    await rating.press("End");
    await page.getByRole("button", { name: "My ranking" }).click();
    await expect(page.getByRole("listitem").first()).toContainText("Norway");
    await page.reload();
    await expect(rating).toHaveAttribute("aria-valuenow", "12");
    await page.getByRole("searchbox", { name: "Find an entry" }).fill("Norway");
    await expect(page.getByRole("listitem")).toHaveCount(1);
    await page.getByRole("button", { name: "Clear rating for Norway" }).click();
    await expect(rating).toHaveAttribute("aria-valuetext", "Not rated");
});

test("country rounds can be selected with scope and difficulty", async ({ page }) => {
    await page.goto("/#/quizzes");
    await page.getByLabel("Country").selectOption("no");
    await page.getByLabel("Question scope").selectOption("local");
    await page.getByRole("radio", { name: /Norway · National selection/ }).click();
    await page.getByRole("button", { name: /Play Norway · National selection solo/ }).click();
    await expect(page.getByRole("heading", { name: "What is Norway's national Eurovision selection called?" })).toBeVisible();
});
