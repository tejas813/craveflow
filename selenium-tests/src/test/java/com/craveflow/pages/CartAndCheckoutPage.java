package com.craveflow.pages;

import org.openqa.selenium.By;
import org.openqa.selenium.WebDriver;

public class CartAndCheckoutPage extends BasePage {
    private final By proceedCheckoutBtn = By.cssSelector("[data-testid='proceed-checkout-btn']");
    private final By addressInput = By.name("delivery_address");
    private final By phoneInput = By.name("phone");
    private final By placeOrderBtn = By.cssSelector("[data-testid='place-order-btn']");
    private final By paymentHeading = By.cssSelector("[data-testid='payment-status-heading']");
    private final By trackOrderBtn = By.cssSelector("[data-testid='track-order-btn']");
    private final By trackingTitle = By.cssSelector("[data-testid='tracking-order-title']");

    public CartAndCheckoutPage(WebDriver driver) {
        super(driver);
    }

    public void increaseQuantity(int itemId) {
        click(By.cssSelector("[data-testid='qty-plus-" + itemId + "']"));
    }

    public String getQuantity(int itemId) {
        return waitForVisible(By.cssSelector("[data-testid='qty-value-" + itemId + "']")).getText();
    }

    public void proceedToCheckout() {
        click(proceedCheckoutBtn);
    }

    public void fillCheckoutAndPlaceOrder(String address, String phone) {
        type(addressInput, address);
        type(phoneInput, phone);
        click(placeOrderBtn);
    }

    public String getPaymentResultHeading() {
        return waitForVisible(paymentHeading).getText();
    }

    public void openOrderTracking() {
        click(trackOrderBtn);
    }

    public String getTrackingTitle() {
        return waitForVisible(trackingTitle).getText();
    }
}
