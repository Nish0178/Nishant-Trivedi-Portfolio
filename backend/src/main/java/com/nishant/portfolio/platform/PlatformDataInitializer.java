package com.nishant.portfolio.platform;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;

@Component
@Order(20)
public class PlatformDataInitializer implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(PlatformDataInitializer.class);

    private final PlatformAccountRepository accountRepository;
    private final ProfileStatsService profileStatsService;

    public PlatformDataInitializer(
            PlatformAccountRepository accountRepository,
            ProfileStatsService profileStatsService
    ) {
        this.accountRepository = accountRepository;
        this.profileStatsService = profileStatsService;
    }

    @Override
    public void run(String... args) {
        try {
            seedPlatformAccounts();
        } catch (Exception e) {
            log.warn("Platform account initialization deferred: {}", e.getMessage());
        }
    }

    private void seedPlatformAccounts() {
        if (accountRepository.count() == 0) {
            log.info("Seeding canonical developer platform accounts into PostgreSQL");

            // 1. GitHub
            PlatformAccount github = new PlatformAccount(
                    PlatformType.GITHUB,
                    "Nish0178",
                    "https://github.com/Nish0178"
            );
            github.setEnabled(true);
            github.setVerified(true);
            github.setFallbackRepos(18);
            github.setFallbackStars(5);
            accountRepository.save(github);

            // 2. LeetCode
            PlatformAccount leetcode = new PlatformAccount(
                    PlatformType.LEETCODE,
                    "Nishant_trivedi01111",
                    "https://leetcode.com/u/Nishant_trivedi01111/"
            );
            leetcode.setEnabled(true);
            leetcode.setVerified(true);
            leetcode.setFallbackTotalSolved(400);
            leetcode.setFallbackRating(1415.0);
            leetcode.setFallbackRank("283969");
            leetcode.setFallbackBadges(1);
            accountRepository.save(leetcode);

            // 3. HackerRank
            PlatformAccount hackerrank = new PlatformAccount(
                    PlatformType.HACKERRANK,
                    "trivedinishant81",
                    "https://www.hackerrank.com/profile/trivedinishant81"
            );
            hackerrank.setEnabled(true);
            hackerrank.setVerified(true);
            hackerrank.setFallbackBadges(5);
            hackerrank.setFallbackStars(20);
            accountRepository.save(hackerrank);

            // 4. CodeChef
            PlatformAccount codechef = new PlatformAccount(
                    PlatformType.CODECHEF,
                    "Nish0178",
                    "https://www.codechef.com/"
            );
            codechef.setEnabled(true);
            codechef.setVerified(false);
            codechef.setFallbackTotalSolved(500);
            accountRepository.save(codechef);

            // 5. GeeksforGeeks
            PlatformAccount gfg = new PlatformAccount(
                    PlatformType.GEEKSFORGEEKS,
                    null,
                    "https://www.geeksforgeeks.org/"
            );
            gfg.setEnabled(false);
            gfg.setVerified(false);
            accountRepository.save(gfg);

            // 6. Codolio
            PlatformAccount codolio = new PlatformAccount(
                    PlatformType.CODOLIO,
                    null,
                    "https://codolio.com/"
            );
            codolio.setEnabled(false);
            codolio.setVerified(false);
            accountRepository.save(codolio);

            log.info("Seeded 6 platform account configurations.");
        }
    }
}
