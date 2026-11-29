package com.beyondlimits.config;

import com.beyondlimits.model.*;
import com.beyondlimits.repository.*;
import com.beyondlimits.security.PasswordUtil;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Component
public class DataInitializer implements CommandLineRunner {

    private final CourseRepository courseRepository;
    private final LessonRepository lessonRepository;
    private final LessonSectionRepository sectionRepository;
    private final QuizRepository quizRepository;
    private final QuestionRepository questionRepository;
    private final AchievementRepository achievementRepository;
    private final UserRepository userRepository;
    private final AccessibilitySettingsRepository settingsRepository;
    private final UserAchievementRepository userAchievementRepository;
    private final LessonProgressRepository lessonProgressRepository;
    private final ArtSubmissionRepository artSubmissionRepository;
    private final PeerPostRepository peerPostRepository;

    public DataInitializer(CourseRepository courseRepository,
                           LessonRepository lessonRepository,
                           LessonSectionRepository sectionRepository,
                           QuizRepository quizRepository,
                           QuestionRepository questionRepository,
                           AchievementRepository achievementRepository,
                           UserRepository userRepository,
                           AccessibilitySettingsRepository settingsRepository,
                           UserAchievementRepository userAchievementRepository,
                           LessonProgressRepository lessonProgressRepository,
                           ArtSubmissionRepository artSubmissionRepository,
                           PeerPostRepository peerPostRepository) {
        this.courseRepository = courseRepository;
        this.lessonRepository = lessonRepository;
        this.sectionRepository = sectionRepository;
        this.quizRepository = quizRepository;
        this.questionRepository = questionRepository;
        this.achievementRepository = achievementRepository;
        this.userRepository = userRepository;
        this.settingsRepository = settingsRepository;
        this.userAchievementRepository = userAchievementRepository;
        this.lessonProgressRepository = lessonProgressRepository;
        this.artSubmissionRepository = artSubmissionRepository;
        this.peerPostRepository = peerPostRepository;
    }

    @Override
    @Transactional
    public void run(String... args) {
        seedAchievements();
        seedDefaultUser();
        if (courseRepository.count() == 0) {
            seedCoursesAndLessons();
        }
        seedArtSubmissions();
        seedPeerPosts();
    }

    private void seedAchievements() {
        if (achievementRepository.count() > 0) return;

        List<Achievement> achievements = List.of(
                new Achievement("first-step", "First Step", "Completed your first lesson", "BookOpen", "getting-started"),
                new Achievement("quiz-whiz", "Quiz Whiz", "Passed a quiz with 80% or higher", "Award", "mastery"),
                new Achievement("streak-3", "On a Roll", "Maintained a 3-day learning streak", "Flame", "streak"),
                new Achievement("settings-hero", "Personalized Experience", "Customized your accessibility settings", "Accessibility", "accessibility"),
                new Achievement("math-pioneer", "Math Pioneer", "Completed the Intro to Algebra course", "Calculator", "mastery"),
                new Achievement("space-cadet", "Cosmic Explorer", "Completed the Solar System course", "Compass", "mastery")
        );
        achievementRepository.saveAll(achievements);
    }

    private void seedDefaultUser() {
        // Ensure student user exists with updated profile & verified status
        if (!userRepository.existsByEmail("alex.rivera@example.com")) {
            User user = new User("alex.rivera@example.com", PasswordUtil.hash("beyondlimit2026"), "Alex Rivera", "Alex Rivera", "student");
            user.setPhone("+91 98765 43210");
            user.setAge(16);
            user.setHighestEducation("SECONDARY_6_12");
            user.setDisabilityCategory("BLIND");
            user.setGovtId("DL-08-UDID-2024-9841");
            user.setInstitution("Delhi Inclusive Senior Secondary School");
            user.setVerificationStatus("VERIFIED");
            user.setStreakDays(5);
            user.setTotalPoints(350);
            user = userRepository.save(user);

            AccessibilitySettings settings = new AccessibilitySettings(user.getId());
            settings.setHighContrast(true);
            settings.setTextSize("large");
            settings.setScreenReaderOptimized(true);
            settings.setAutoReadAloud(true);
            settingsRepository.save(settings);

            userAchievementRepository.save(new UserAchievement(user.getId(), "first-step"));
            userAchievementRepository.save(new UserAchievement(user.getId(), "streak-3"));

            LessonProgress lp = new LessonProgress(user.getId(), "lesson-alg-1");
            lp.setCompleted(true);
            lp.setCompletedSections("0,1,2,3");
            lessonProgressRepository.save(lp);
        } else {
            userRepository.findByEmail("alex.rivera@example.com").ifPresent(u -> {
                if (!PasswordUtil.isHashed(u.getPassword())) {
                    u.setPassword(PasswordUtil.hash("beyondlimit2026"));
                }
                if (u.getPhone() == null) u.setPhone("+91 98765 43210");
                if (u.getAge() == null) u.setAge(16);
                if (u.getHighestEducation() == null) u.setHighestEducation("SECONDARY_6_12");
                if (u.getDisabilityCategory() == null) u.setDisabilityCategory("BLIND");
                if (u.getGovtId() == null) u.setGovtId("DL-08-UDID-2024-9841");
                if (u.getInstitution() == null) u.setInstitution("Delhi Inclusive Senior Secondary School");
                u.setVerificationStatus("VERIFIED");
                userRepository.save(u);
            });
        }

        // Ensure admin user exists with updated password & verified status
        if (!userRepository.existsByEmail("admin@beyondlimits.com")) {
            User admin = new User("admin@beyondlimits.com", PasswordUtil.hash("beyondlimit2026"), "Admin User", "Admin User", "admin");
            admin.setPhone("+91 98000 11223");
            admin.setAge(35);
            admin.setHighestEducation("POSTGRADUATE_PG");
            admin.setDisabilityCategory("GENERAL");
            admin.setGovtId("ADMIN-GOV-AUTH-01");
            admin.setInstitution("Beyond Limits Central Administration");
            admin.setVerificationStatus("VERIFIED");
            admin.setStreakDays(0);
            admin.setTotalPoints(0);
            admin = userRepository.save(admin);

            AccessibilitySettings adminSettings = new AccessibilitySettings(admin.getId());
            settingsRepository.save(adminSettings);
        } else {
            userRepository.findByEmail("admin@beyondlimits.com").ifPresent(u -> {
                if (!PasswordUtil.isHashed(u.getPassword())) {
                    u.setPassword(PasswordUtil.hash("beyondlimit2026"));
                }
                if (u.getPhone() == null) u.setPhone("+91 98000 11223");
                if (u.getAge() == null) u.setAge(35);
                if (u.getHighestEducation() == null) u.setHighestEducation("POSTGRADUATE_PG");
                if (u.getDisabilityCategory() == null) u.setDisabilityCategory("GENERAL");
                if (u.getGovtId() == null) u.setGovtId("ADMIN-GOV-AUTH-01");
                if (u.getInstitution() == null) u.setInstitution("Beyond Limits Central Administration");
                u.setVerificationStatus("VERIFIED");
                userRepository.save(u);
            });
        }

        // Seed sample pending student 1 (Primary / Autism / Has UDID)
        if (!userRepository.existsByEmail("aarav.mehta@example.com")) {
            User p1 = new User("aarav.mehta@example.com", "beyondlimit2026", "Aarav Mehta", "Aarav Mehta", "student");
            p1.setPhone("+91 97112 33445");
            p1.setAge(9);
            p1.setHighestEducation("PRIMARY_1_5");
            p1.setDisabilityCategory("NEURODIVERGENT");
            p1.setGovtId("MH-12-UDID-2025-4421");
            p1.setInstitution("Sunrise Primary Inclusive School, Pune");
            p1.setVerificationStatus("PENDING_VERIFICATION");
            p1.setStreakDays(1);
            p1.setTotalPoints(50);
            userRepository.save(p1);
            settingsRepository.save(new AccessibilitySettings(p1.getId()));
        }

        // Seed sample pending student 2 (Undergraduate / Deaf / No Govt ID optional)
        if (!userRepository.existsByEmail("sneha.reddy@example.com")) {
            User p2 = new User("sneha.reddy@example.com", "beyondlimit2026", "Sneha Reddy", "Sneha Reddy", "student");
            p2.setPhone("+91 98450 67890");
            p2.setAge(20);
            p2.setHighestEducation("UNDERGRADUATE_UG");
            p2.setDisabilityCategory("DEAF_HARD_OF_HEARING");
            p2.setGovtId(null); // Demonstrates optional Govt ID
            p2.setInstitution("National Institute of Technology, Warangal");
            p2.setVerificationStatus("PENDING_VERIFICATION");
            p2.setStreakDays(1);
            p2.setTotalPoints(50);
            userRepository.save(p2);
            settingsRepository.save(new AccessibilitySettings(p2.getId()));
        }
    }

    private void seedCoursesAndLessons() {
        // Course 1: Algebra
        Course algebra = new Course(
                "course-alg-1",
                "Introduction to Algebra",
                "Learn the building blocks of algebraic thinking through clear patterns, intuitive real-world examples, and step-by-step problem solving.",
                "math",
                "beginner",
                45,
                "Calculator",
                "Equations, Variables, Problem Solving"
        );
        courseRepository.save(algebra);

        Lesson algLesson1 = new Lesson("lesson-alg-1", algebra, "Variables and Expressions", 15, 0);
        Lesson algLesson2 = new Lesson("lesson-alg-2", algebra, "One-Step Equations", 15, 1);
        Lesson algLesson3 = new Lesson("lesson-alg-3", algebra, "Two-Step Equations & Real-World Applications", 15, 2);
        lessonRepository.saveAll(List.of(algLesson1, algLesson2, algLesson3));

        sectionRepository.saveAll(List.of(
                new LessonSection(algLesson1, "What is a Variable?",
                        "A variable is a letter or symbol that stands in for an unknown number or a value that can change.\n\nThink of a variable like an empty box. You can put different numbers inside the box depending on the situation.\n\nFor example, if you earn $10 per hour of tutoring, your total earnings equal 10 times the number of hours worked. We write this as:\n\n`earnings = 10 * h`\n\nHere, `h` represents the number of hours.", 0),
                new LessonSection(algLesson1, "Writing Algebraic Expressions",
                        "An algebraic expression combines numbers, variables, and operation symbols like plus, minus, multiply, and divide.\n\nNotice that an expression does NOT have an equals sign. When we add an equals sign, it turns into an equation.\n\nExamples:\n- \"Three more than a number\": `x + 3`\n- \"Twice a number\": `2n`\n- \"Five less than a number\": `y - 5`", 1),
                new LessonSection(algLesson1, "Evaluating Expressions",
                        "To evaluate an expression, replace the variable with a given number and solve using standard order of operations (PEMDAS).\n\nExample:\nEvaluate `3x + 4` when `x = 5`.\nStep 1: Replace `x` with 5 -> `3(5) + 4`\nStep 2: Multiply 3 by 5 -> `15 + 4`\nStep 3: Add 4 -> `19`.", 2),
                new LessonSection(algLesson1, "Practice: Try It Yourself",
                        "Review these key rules:\n1. A variable is a placeholder for a number.\n2. Expressions do not have an equals sign.\n3. Follow the order of operations when calculating.\n\nNow you're ready to test your knowledge in the checkpoint quiz!", 3)
        ));

        // Quiz for Algebra
        Quiz algQuiz = new Quiz("quiz-alg-1", "course-alg-1", "Algebra Fundamentals Checkpoint", 70);
        quizRepository.save(algQuiz);

        Question q1 = new Question("q-alg-1", algQuiz, "What does a variable represent in mathematics?",
                "A variable is a letter or symbol that represents an unknown or changing value.", "opt-1b", 0);
        Question q2 = new Question("q-alg-2", algQuiz, "If x = 4, what is the value of 3x + 2?",
                "Substitute 4 for x: 3(4) + 2 = 12 + 2 = 14.", "opt-2c", 1);
        Question q3 = new Question("q-alg-3", algQuiz, "Which of the following is an expression, not an equation?",
                "An expression does not contain an equals sign. '4x + 7' has no equals sign.", "opt-3a", 2);
        Question q4 = new Question("q-alg-4", algQuiz, "What is the inverse operation of multiplication?",
                "Division is the inverse (opposite) operation of multiplication.", "opt-4b", 3);
        questionRepository.saveAll(List.of(q1, q2, q3, q4));

        q1.getOptions().addAll(List.of(
                new Option("opt-1a", q1, "A fixed number that never changes"),
                new Option("opt-1b", q1, "A letter or symbol that represents an unknown or changing value"),
                new Option("opt-1c", q1, "An operation like addition or subtraction"),
                new Option("opt-1d", q1, "The answer to an equation")
        ));
        q2.getOptions().addAll(List.of(
                new Option("opt-2a", q2, "9"),
                new Option("opt-2b", q2, "12"),
                new Option("opt-2c", q2, "14"),
                new Option("opt-2d", q2, "20")
        ));
        q3.getOptions().addAll(List.of(
                new Option("opt-3a", q3, "4x + 7"),
                new Option("opt-3b", q3, "4x + 7 = 15"),
                new Option("opt-3c", q3, "2x = 8"),
                new Option("opt-3d", q3, "x - 3 = 0")
        ));
        q4.getOptions().addAll(List.of(
                new Option("opt-4a", q4, "Addition"),
                new Option("opt-4b", q4, "Division"),
                new Option("opt-4c", q4, "Subtraction"),
                new Option("opt-4d", q4, "Squaring")
        ));
        questionRepository.saveAll(List.of(q1, q2, q3, q4));

        // Course 2: Solar System
        Course science = new Course(
                "course-space-1",
                "The Solar System & Beyond",
                "Explore the planets, moons, asteroids, and stars that make up our cosmic neighborhood with rich descriptive guides and visual storytelling.",
                "science",
                "beginner",
                35,
                "FlaskConical",
                "Astronomy, Planets, Exploration"
        );
        courseRepository.save(science);

        Lesson spaceLesson1 = new Lesson("lesson-space-1", science, "Our Cosmic Neighborhood", 12, 0);
        Lesson spaceLesson2 = new Lesson("lesson-space-2", science, "The Rocky Inner Planets", 12, 1);
        Lesson spaceLesson3 = new Lesson("lesson-space-3", science, "The Gas Giants & Beyond", 11, 2);
        lessonRepository.saveAll(List.of(spaceLesson1, spaceLesson2, spaceLesson3));

        sectionRepository.saveAll(List.of(
                new LessonSection(spaceLesson1, "The Sun: Center of Our System",
                        "At the center of our solar system is the Sun, a yellow dwarf star containing 99.8% of the total mass of the solar system.\n\nThe Sun provides the light and warmth that sustains life on Earth and keeps all eight planets orbiting through gravitational pull.", 0),
                new LessonSection(spaceLesson1, "The Eight Planets",
                        "Our solar system has eight recognized planets organized into two distinct groups:\n\n1. Terrestrial (Rocky) Planets: Mercury, Venus, Earth, and Mars.\n2. Gas and Ice Giants: Jupiter, Saturn, Uranus, and Neptune.", 1)
        ));

        // Course 3: Digital Literacy
        Course digital = new Course(
                "course-digital-1",
                "Digital Literacy & Online Safety",
                "Learn how to navigate the web safely, protect your personal information, recognize online risks, and communicate respectfully.",
                "digital",
                "beginner",
                30,
                "Monitor",
                "Internet, Privacy, Security"
        );
        courseRepository.save(digital);

        Lesson digLesson1 = new Lesson("lesson-dig-1", digital, "Strong Passwords & Account Security", 10, 0);
        Lesson digLesson2 = new Lesson("lesson-dig-2", digital, "Recognizing Scams & Phishing", 10, 1);
        lessonRepository.saveAll(List.of(digLesson1, digLesson2));

        // Course 4: Life Skills
        Course lifeSkills = new Course(
                "course-life-1",
                "Time Management & Daily Habits",
                "Practical strategies for organizing your study routine, setting realistic goals, and maintaining a balanced, healthy schedule.",
                "life-skills",
                "beginner",
                25,
                "Heart",
                "Productivity, Habits, Planning"
        );
        courseRepository.save(lifeSkills);

        Lesson lifeLesson1 = new Lesson("lesson-life-1", lifeSkills, "Setting SMART Goals", 12, 0);
        lessonRepository.save(lifeLesson1);
    }

    private void seedArtSubmissions() {
        if (artSubmissionRepository.count() > 0) return;

        User student = userRepository.findByEmail("alex.rivera@example.com").orElse(null);
        if (student == null) return;

        // 1. Blue Pottery Vase - Listed for Sale
        ArtSubmission pottery = new ArtSubmission(
                student.getId(),
                student.getName(),
                "Handcrafted Indigo Ceramic Terracotta Vase",
                "Authentic handcrafted blue and white floral ceramic vase, sculpted on a kick-wheel with low-temperature glaze and traditional artisanal firing techniques.",
                "POTTERY_CLAY",
                "https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?auto=format&fit=crop&w=800&q=80",
                850.0
        );
        pottery.setApprovedPrice(850.0);
        pottery.setStatus("LISTED_FOR_SALE");
        pottery.setMaterialsUsed("Natural terracotta clay, cobalt mineral glaze");
        pottery.setDimensions("22cm height x 12cm diameter, 650g");
        pottery.setAdminFeedback("Exquisite craftsmanship and firing consistency. Verified for public ArtAbility marketplace listing.");
        pottery.setListedAt(java.time.LocalDateTime.now().minusDays(2));

        // 2. Aromatherapy Candle - Listed for Sale
        ArtSubmission candle = new ArtSubmission(
                student.getId(),
                student.getName(),
                "Botanical Lavender & Rosemary Soy Candle",
                "Calming hand-poured soy wax candle infused with organic lavender and wild rosemary essential oils. Designed for sensory relaxation and focused study environments.",
                "CANDLES",
                "https://images.unsplash.com/photo-1603006905003-be475563bc59?auto=format&fit=crop&w=800&q=80",
                450.0
        );
        candle.setApprovedPrice(420.0);
        candle.setStatus("LISTED_FOR_SALE");
        candle.setMaterialsUsed("100% natural soy wax, cotton wick, botanical oils");
        candle.setDimensions("8cm x 7cm jar, 200g, 40hr burn time");
        candle.setAdminFeedback("Adjusted suggested price to ₹420 to align with artisan pricing guidelines.");
        candle.setListedAt(java.time.LocalDateTime.now().minusDays(1));

        // 3. Digital Abstract Nebula Canvas - Approved
        ArtSubmission artwork = new ArtSubmission(
                student.getId(),
                student.getName(),
                "Cosmic Nebula Sensory Harmony Canvas",
                "Digital artistic study exploring calming purple hues and deep indigo celestial gradients to relieve visual strain and promote neurodiverse focus.",
                "DRAWINGS_PAINTINGS",
                "https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?auto=format&fit=crop&w=800&q=80",
                1200.0
        );
        artwork.setApprovedPrice(1150.0);
        artwork.setStatus("APPROVED");
        artwork.setMaterialsUsed("Digital high-res print on archival museum-grade canvas");
        artwork.setDimensions("30cm x 40cm mounted frame");
        artwork.setAdminFeedback("Quality standards approved. Ready for marketplace release whenever you choose.");

        // 4. Macramé Wall Hanging - Pending Review
        ArtSubmission craft = new ArtSubmission(
                student.getId(),
                student.getName(),
                "Bohemian Handwoven Macramé Wall Tapestry",
                "Intricately knotted natural unbleached cotton cord wall decor mounted on a polished driftwood dowel. Handmade with love and tactile precision.",
                "CRAFTS_DECORATIVE",
                "https://images.unsplash.com/photo-1584589167171-541ce45ff1ee?auto=format&fit=crop&w=800&q=80",
                750.0
        );
        craft.setStatus("PENDING_REVIEW");
        craft.setMaterialsUsed("Natural cotton cord, smoothed driftwood branch");
        craft.setDimensions("45cm width x 60cm length");

        // 5. Terracotta Beaded Necklace - Changes Requested
        ArtSubmission jewellery = new ArtSubmission(
                student.getId(),
                student.getName(),
                "Handmade Earth-Tone Terracotta Beaded Necklace",
                "Sun-dried and kiln-hardened terracotta beads hand-painted with earthy acrylic pigments and strung on adjustable jute cord.",
                "JEWELLERY",
                "https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=800&q=80",
                380.0
        );
        jewellery.setStatus("CHANGES_REQUESTED");
        jewellery.setMaterialsUsed("Clay beads, natural jute cord, wooden clasp");
        jewellery.setDimensions("Adjustable length (40cm - 60cm)");
        jewellery.setAdminFeedback("Beautiful concept! Please upload a clearer close-up photograph of the wooden clasp mechanism and confirm cord tensile strength.");

        artSubmissionRepository.saveAll(List.of(pottery, candle, artwork, craft, jewellery));
    }

    private void seedPeerPosts() {
        if (peerPostRepository.count() > 0) return;

        PeerPost p1 = new PeerPost();
        p1.setId("p-1");
        p1.setAuthor("Ananya S.");
        p1.setAvatar("🌻");
        p1.setBadge("LuminaSign Peer");
        p1.setTopic("wins");
        p1.setText("I finally finished all 3 missions in the Pizza Division Lab without rushing! Last week I felt so stuck, so taking small breaks really helped.");
        p1.setTimeLabel("12 mins ago");
        p1.setHugCount(6);
        p1.setHearCount(3);
        p1.setCheerCount(9);
        p1.setProudCount(11);
        p1.setRepliesJson("[{\"id\":\"r-1\",\"author\":\"Rohan M.\",\"badge\":\"NeuroBloom Peer\",\"text\":\"That is awesome!! Small breaks are a superpower — super proud of you! 🌟\",\"time\":\"8 mins ago\"}]");

        PeerPost p2 = new PeerPost();
        p2.setId("p-2");
        p2.setAuthor("Gentle Owl (Anonymous)");
        p2.setAvatar("🦉");
        p2.setBadge("Kindred Member");
        p2.setTopic("overwhelmed");
        p2.setText("Today felt really noisy and my brain battery hit zero halfway through studying. Anyone else have days where even starting feels heavy?");
        p2.setTimeLabel("28 mins ago");
        p2.setHugCount(14);
        p2.setHearCount(12);
        p2.setCheerCount(7);
        p2.setProudCount(4);
        p2.setRepliesJson("[{\"id\":\"r-2\",\"author\":\"Meera K.\",\"badge\":\"EchoVerse Peer\",\"text\":\"Yes, 100%! On those days I just do one 2-minute breathing break and count showing up as a win. Sending a big hug 🫂\",\"time\":\"19 mins ago\"}]");

        PeerPost p3 = new PeerPost();
        p3.setId("p-3");
        p3.setAuthor("Kabir D.");
        p3.setAvatar("🎧");
        p3.setBadge("EchoVerse Peer");
        p3.setTopic("stress");
        p3.setText("Getting a little nervous before my science quiz tomorrow. Trying to remind myself that one score does not define me.");
        p3.setTimeLabel("1 hr ago");
        p3.setHugCount(8);
        p3.setHearCount(5);
        p3.setCheerCount(10);
        p3.setProudCount(6);
        p3.setRepliesJson("[]");

        peerPostRepository.saveAll(List.of(p1, p2, p3));
    }
}
