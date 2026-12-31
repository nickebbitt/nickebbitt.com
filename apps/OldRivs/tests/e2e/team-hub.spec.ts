import { expect, test } from "@playwright/test";

test("shows the public team hub with club-maintained results and standings", async ({
  page
}) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "UNDER 13s" })).toBeVisible();
  await expect(
    page.getByText("Tiki Taka Leverkusen", { exact: true })
  ).toBeVisible();
  await page
    .getByRole("article")
    .filter({ hasText: "Latest result" })
    .getByRole("button", { name: /Show match details/ })
    .click();
  await expect(page.locator(".match-statistics dt").first()).toHaveAttribute(
    "aria-label",
    "Goal"
  );
  const earlierResults = page.getByRole("list", { name: "Earlier results" });
  await earlierResults
    .getByText("Moss Bank Yellows", { exact: true })
    .last()
    .click();
  await expect(
    earlierResults.locator("details[open] .match-statistics")
  ).toBeVisible();
  await expect(
    page
      .getByRole("list", { name: "Coming up" })
      .getByText("Little Lever Tigers")
      .first()
  ).toBeVisible();
  await expect(page.getByRole("tab")).toHaveText(["Matches", "Table", "Stats"]);
  await page.getByRole("tab", { name: "Table" }).click();
  await expect(
    page.getByRole("tab", { name: "Table", selected: true })
  ).toBeVisible();
  await expect(
    page.getByText("Old Rivingtonians", { exact: true })
  ).toBeVisible();
  await page.getByRole("tab", { name: "Stats" }).click();
  await expect(
    page.getByRole("tab", { name: "Stats", selected: true })
  ).toBeVisible();
});
