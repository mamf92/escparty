import { expect, test } from "@playwright/test";
import { hostParty } from "./helpers";

/*
 * Home's two ways in, end to end: one code field opens whatever the host
 * runs. A scoreboard party's code goes to the party, a quiz room's code
 * joins the room, each as soon as the fourth letter is typed.
 */

test("Join a party opens a scoreboard party from its code", async ({ browser }) => {
    const [host, guest] = await Promise.all([0, 1].map(async () => (await browser.newContext()).newPage()));
    const code = await hostParty(host, "Loreen");

    await guest.goto("/");
    await guest.getByRole("button", { name: "Join a party" }).click();
    await guest.getByLabel("Party code").pressSequentially(code.toLowerCase());
    await expect(guest).toHaveURL(new RegExp(`#/party/${code}$`));
    await expect(guest.getByRole("spinbutton", { name: "Your name" })).toBeVisible();
});

test("Join a party joins a quiz room from its code", async ({ browser }) => {
    const [host, guest] = await Promise.all([0, 1].map(async () => (await browser.newContext()).newPage()));
    await host.goto("/");
    await host.getByRole("button", { name: "Host a party" }).click();
    await host.getByRole("button", { name: /^Host a quiz/ }).click();
    await host.getByRole("button", { name: /^Host and play/ }).click();
    await expect(host).toHaveURL(/#\/lobby$/);
    const code = await host.evaluate(() => localStorage.getItem("gameCode"));

    await guest.goto("/#/join");
    await guest.getByLabel("Party code").pressSequentially(code!);
    await expect(guest).toHaveURL(/#\/lobby$/);
    await expect(guest.getByRole("button", { name: "I'm ready" })).toBeVisible();

    // Closing a tab should offer the same contestant a way back in.
    const identity = await guest.evaluate(() => [localStorage.getItem("playerId"), localStorage.getItem("playerName")]);
    expect(identity.every(Boolean)).toBe(true);
    const device = guest.context();
    await guest.close();
    const returning = await device.newPage();
    await returning.goto(`/#/join/${code}`);
    const rejoin = returning.getByRole("button", { name: /^Rejoin as / });
    await expect(rejoin).toBeFocused();
    await rejoin.press("Enter");
    await expect(returning).toHaveURL(/#\/lobby$/);
    await expect(returning.getByRole("button", { name: "I'm ready" })).toBeVisible();
    expect(await returning.evaluate(() => [localStorage.getItem("playerId"), localStorage.getItem("playerName")])).toEqual(identity);
});

test("The green room's QR link joins the room", async ({ browser }) => {
    const [host, guest] = await Promise.all([0, 1].map(async () => (await browser.newContext()).newPage()));
    await host.goto("/");
    await host.getByRole("button", { name: "Host a party" }).click();
    await host.getByRole("button", { name: /^Host a quiz/ }).click();
    await host.getByRole("button", { name: /^Host and play/ }).click();
    await expect(host).toHaveURL(/#\/lobby$/);
    await host.getByRole("button", { name: "Show QR code" }).click();
    await expect(host.getByRole("dialog", { name: "Scan to join" })).toBeVisible();
    const code = await host.evaluate(() => localStorage.getItem("gameCode"));

    // What the QR code carries: a join link with the code in it.
    await guest.goto(`/#/join/${code}`);
    await expect(guest).toHaveURL(/#\/lobby$/);
    await expect(guest.getByRole("button", { name: "I'm ready" })).toBeVisible();
});
