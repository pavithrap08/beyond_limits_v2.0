package com.beyondlimits;

import io.github.cdimascio.dotenv.Dotenv;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
public class BeyondLimitsApplication {

    public static void main(String[] args) {
        loadDotenv();
        SpringApplication.run(BeyondLimitsApplication.class, args);
    }

    private static void loadDotenv() {
        try {
            Dotenv dotenv = Dotenv.configure().ignoreIfMissing().load();
            applyDotenv(dotenv);

            Dotenv parentDotenv = Dotenv.configure().directory("../").ignoreIfMissing().load();
            applyDotenv(parentDotenv);
        } catch (Exception ignored) {
        }
    }

    private static void applyDotenv(Dotenv dotenv) {
        dotenv.entries().forEach(entry -> {
            if (System.getProperty(entry.getKey()) == null && System.getenv(entry.getKey()) == null) {
                System.setProperty(entry.getKey(), entry.getValue());
            }
        });
    }
}
