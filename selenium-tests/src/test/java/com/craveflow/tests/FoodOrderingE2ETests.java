package com.craveflow.tests;

import com.craveflow.base.BaseTest;
import com.craveflow.pages.*;
import org.openqa.selenium.By;
import org.openqa.selenium.JavascriptExecutor;
import org.openqa.selenium.support.ui.ExpectedConditions;
import org.openqa.selenium.support.ui.WebDriverWait;
import org.testng.Assert;
import org.testng.annotations.Test;

import java.time.Duration;

public class FoodOrderingE2ETests extends BaseTest {

    private String uniqueEmail;

    private void clearSession() {
        if (driver.getCurrentUrl().startsWith("http")) {
            ((JavascriptExecutor) driver).executeScript("localStorage.clear();");
        }
    }

    @Test(priority = 1)
    public void test01_UserRegistration() {
        uniqueEmail = "selenium_" + System.currentTimeMillis() + "@craveflow.com";
        driver.get(baseUrl + "/register");
        AuthPage auth = new AuthPage(driver);
        auth.register("Selenium Tester", uniqueEmail, "+919876543299", "customer", "Password@123");

        new WebDriverWait(driver, Duration.ofSeconds(15))
                .until(ExpectedConditions.urlToBe(baseUrl + "/"));
        Assert.assertTrue(driver.getCurrentUrl().endsWith("/"));
    }

    @Test(priority = 2)
    public void test02_InvalidLogin() {
        clearSession();
        driver.get(baseUrl + "/login");

        AuthPage auth = new AuthPage(driver);
        auth.login("customer@craveflow.com", "WrongPassword123");
        String err = auth.getLoginError();
        Assert.assertTrue(err.toLowerCase().contains("invalid"), "Expected invalid credentials error, got: " + err);
    }

    @Test(priority = 3)
    public void test03_ValidUserLogin() {
        clearSession();
        driver.get(baseUrl + "/login");
        AuthPage auth = new AuthPage(driver);
        auth.login("customer@craveflow.com", "Password@123");

        new WebDriverWait(driver, Duration.ofSeconds(15))
                .until(ExpectedConditions.urlToBe(baseUrl + "/"));
        Assert.assertTrue(driver.getCurrentUrl().endsWith("/"));
    }

    @Test(priority = 4)
    public void test04_RestaurantSearch() {
        driver.get(baseUrl + "/restaurants");
        RestaurantsPage restPage = new RestaurantsPage(driver);
        restPage.searchRestaurant("Spice Garden");

        WebDriverWait wait = new WebDriverWait(driver, Duration.ofSeconds(15));
        wait.until(ExpectedConditions.urlContains("search=Spice"));
        wait.until(ExpectedConditions.visibilityOfElementLocated(By.cssSelector("[data-testid='restaurant-card-1']")));
        Assert.assertTrue(driver.getPageSource().contains("Spice Garden Bistro"));
    }

    @Test(priority = 5)
    public void test05_FoodSelection() {
        RestaurantsPage restPage = new RestaurantsPage(driver);
        restPage.openRestaurantById(1);

        WebDriverWait wait = new WebDriverWait(driver, Duration.ofSeconds(15));
        wait.until(ExpectedConditions.urlContains("/restaurants/1"));
        wait.until(ExpectedConditions.visibilityOfElementLocated(By.cssSelector("[data-testid='food-item-1']")));
        Assert.assertTrue(driver.getPageSource().contains("Butter Chicken Masala"));
    }

    @Test(priority = 6)
    public void test06_AddToCart() {
        RestaurantDetailPage detail = new RestaurantDetailPage(driver);
        detail.addFoodItemToCart(1);
        Assert.assertEquals(detail.getCartBadgeCount(), "1");
    }

    @Test(priority = 7)
    public void test07_QuantityUpdateInCart() {
        RestaurantDetailPage detail = new RestaurantDetailPage(driver);
        detail.goToCart();

        CartAndCheckoutPage cartPage = new CartAndCheckoutPage(driver);
        cartPage.increaseQuantity(1);
        Assert.assertEquals(cartPage.getQuantity(1), "2");
    }

    @Test(priority = 8)
    public void test08_Checkout() {
        CartAndCheckoutPage cartPage = new CartAndCheckoutPage(driver);
        cartPage.proceedToCheckout();

        new WebDriverWait(driver, Duration.ofSeconds(15))
                .until(ExpectedConditions.urlContains("/checkout"));
        Assert.assertTrue(driver.getCurrentUrl().contains("/checkout"));
    }

    @Test(priority = 9)
    public void test09_SuccessfulSimulatedPayment() {
        CartAndCheckoutPage checkout = new CartAndCheckoutPage(driver);
        checkout.fillCheckoutAndPlaceOrder("45 Residency Road, Bengaluru 560025", "+919876543210");

        String heading = checkout.getPaymentResultHeading();
        Assert.assertTrue(heading.contains("Payment Successful"), "Expected payment success, got: " + heading);
    }

    @Test(priority = 10)
    public void test10_OrderTracking() {
        CartAndCheckoutPage paymentPage = new CartAndCheckoutPage(driver);
        paymentPage.openOrderTracking();

        String title = paymentPage.getTrackingTitle();
        Assert.assertTrue(title.contains("Tracking Order #"), "Expected tracking page title, got: " + title);
    }

    @Test(priority = 11)
    public void test11_AdminLogin() {
        clearSession();
        driver.get(baseUrl + "/login");

        AuthPage auth = new AuthPage(driver);
        auth.login("admin@spicegarden.com", "Password@123");

        new WebDriverWait(driver, Duration.ofSeconds(15))
                .until(ExpectedConditions.urlContains("/admin"));
        Assert.assertTrue(driver.getCurrentUrl().contains("/admin"));
    }

    @Test(priority = 12)
    public void test12_RestaurantAdminOrderManagement() {
        AdminPage admin = new AdminPage(driver);
        Assert.assertTrue(admin.isOrderVisible(2) || admin.isOrderVisible(1), "Expected customer order in Admin Portal");
    }
}
