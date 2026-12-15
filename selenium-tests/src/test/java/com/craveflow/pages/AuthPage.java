package com.craveflow.pages;

import org.openqa.selenium.By;
import org.openqa.selenium.WebDriver;
import org.openqa.selenium.support.ui.Select;

public class AuthPage extends BasePage {
    private final By fullNameInput = By.name("full_name");
    private final By emailInput = By.name("email");
    private final By phoneInput = By.name("phone");
    private final By roleSelect = By.name("role");
    private final By passwordInput = By.name("password");
    private final By confirmPasswordInput = By.name("confirm_password");
    private final By submitBtn = By.cssSelector("button[type='submit']");
    private final By loginErrorBanner = By.cssSelector("[data-testid='login-error']");

    public AuthPage(WebDriver driver) {
        super(driver);
    }

    public void register(String fullName, String email, String phone, String role, String password) {
        type(fullNameInput, fullName);
        type(emailInput, email);
        type(phoneInput, phone);
        new Select(waitForVisible(roleSelect)).selectByValue(role);
        type(passwordInput, password);
        type(confirmPasswordInput, password);
        click(submitBtn);
    }

    public void login(String email, String password) {
        type(emailInput, email);
        type(passwordInput, password);
        click(submitBtn);
    }

    public String getLoginError() {
        return waitForVisible(loginErrorBanner).getText();
    }
}
