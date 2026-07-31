package com.collabcode.backend;

import java.util.TimeZone;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
public class BackendApplication {

    public static void main(String[] args) {
        TimeZone.setDefault(TimeZone.getTimeZone("UTC"));

        System.out.println("TZ = " + TimeZone.getDefault());
        System.out.println("user.timezone = "
                + System.getProperty("user.timezone"));

        SpringApplication.run(BackendApplication.class, args);
    }
}