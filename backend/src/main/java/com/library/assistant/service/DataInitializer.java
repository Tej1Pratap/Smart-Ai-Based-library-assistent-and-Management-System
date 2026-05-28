package com.library.assistant.service;

import com.library.assistant.model.Book;
import com.library.assistant.model.User;
import com.library.assistant.repository.BookRepository;
import com.library.assistant.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

@Component
public class DataInitializer implements CommandLineRunner {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private BookRepository bookRepository;

    @org.springframework.beans.factory.annotation.Value("${admin.email:admin@library.com}")
    private String defaultAdminEmail;

    @org.springframework.beans.factory.annotation.Value("${admin.password:AdminPassword123}")
    private String defaultAdminPassword;

    @Override
    public void run(String... args) throws Exception {
        System.out.println("Checking data initialization...");
        
        if (userRepository.findByEmail(defaultAdminEmail).isEmpty()) {
            User admin = new User();
            admin.setUsername("Admin");
            admin.setEmail(defaultAdminEmail);
            admin.setPassword(defaultAdminPassword);
            admin.setRole("ADMIN");
            admin.setName("System Admin");
            userRepository.save(admin);
            System.out.println("Admin user created.");
        }
        
        if (bookRepository.count() == 0) {
            System.out.println("Seeding sample books...");
            saveBook("Atomic Habits", "James Clear", "A supreme guide to building good habits and breaking bad ones.", "https://images-na.ssl-images-amazon.com/images/I/91bYsX41hHL.jpg", "AVAILABLE", "Self-Help");
            saveBook("Clean Code", "Robert C. Martin", "A handbook of agile software craftsmanship.", "https://images-na.ssl-images-amazon.com/images/I/41xShme7giL._SX376_BO1,204,203,200_.jpg", "AVAILABLE", "Programming");
            saveBook("Effective Java", "Joshua Bloch", "Best practices for the Java platform.", "https://images-na.ssl-images-amazon.com/images/I/4166nvyB7tL._SX376_BO1,204,203,200_.jpg", "AVAILABLE", "Programming");
            saveBook("The Alchemist", "Paulo Coelho", "A fable about following your dream.", "https://images-na.ssl-images-amazon.com/images/I/51Z0nLAfLmL._SX331_BO1,204,203,200_.jpg", "AVAILABLE", "Fiction");
            saveBook("Deep Work", "Cal Newport", "Rules for focused success in a distracted world.", "https://images-na.ssl-images-amazon.com/images/I/417yLqhML6L._SX326_BO1,204,203,200_.jpg", "AVAILABLE", "Productivity");
            saveBook("Digital Minimalism", "Cal Newport", "Choosing a focused life in a noisy world.", "https://images-na.ssl-images-amazon.com/images/I/41-6p6t93XL._SX329_BO1,204,203,200_.jpg", "AVAILABLE", "Productivity");
            System.out.println("Seeding complete. Total books: " + bookRepository.count());
        } else {
            System.out.println("Books already exist. Total: " + bookRepository.count());
        }

        // Seed Digital PDF Books for the first 4 categories (2 books each)
        System.out.println("Seeding digital PDF books...");
        seedDigitalBook("Introduction to Computer Science & Programming", "Dr. David J. Malan", 
            "A comprehensive introduction to the intellectual enterprises of computer science and the art of programming.", 
            "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=400", "AVAILABLE", 
            "Computer Science & IT", "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf");
            
        seedDigitalBook("Modern Software Architecture", "Mark Richards", 
            "An engineering approach to designing, building, and maintaining modern software systems.", 
            "https://images.unsplash.com/photo-1605379399642-870262d3d051?w=400", "AVAILABLE", 
            "Computer Science & IT", "https://www.pdf995.com/samples/pdf.pdf");

        seedDigitalBook("Fundamentals of Thermodynamics", "Claus Borgnakke", 
            "A classic textbook providing a comprehensive and rigorous treatment of classical thermodynamics.", 
            "https://images.unsplash.com/photo-1581092160607-ee22621dd758?w=400", "AVAILABLE", 
            "Mechanical Engineering", "https://www.antennahouse.com/hubfs/xsl-fo-sample/pdf/basic-link-1.pdf");

        seedDigitalBook("Theory of Machines and Mechanisms", "John J. Uicker", 
            "An in-depth study of the kinematic and dynamic analysis of machines and mechanical systems.", 
            "https://images.unsplash.com/photo-1537462715879-360eeb61a0bc?w=400", "AVAILABLE", 
            "Mechanical Engineering", "https://www.clickdimensions.com/links/TestPDFfile.pdf");

        seedDigitalBook("Principles of Electromagnetics", "Matthew N.O. Sadiku", 
            "A clear and student-friendly introduction to electrostatic, magnetostatic, and time-varying fields.", 
            "https://images.unsplash.com/photo-1517420712367-bf0e54c2598b?w=400", "AVAILABLE", 
            "Electrical & Electronics", "https://www.orimi.com/pdf-test.pdf");

        seedDigitalBook("Microelectronic Circuits", "Adel S. Sedra", 
            "The gold standard of electrical engineering textbooks, explaining electronic circuits clearly.", 
            "https://images.unsplash.com/photo-1518770660439-4636190af475?w=400", "AVAILABLE", 
            "Electrical & Electronics", "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf");

        seedDigitalBook("Surveying and Levelling", "N.N. Basak", 
            "A foundational text on the principles and techniques of land surveying and levelling.", 
            "https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=400", "AVAILABLE", 
            "Civil Engineering", "https://www.antennahouse.com/hubfs/xsl-fo-sample/pdf/basic-link-1.pdf");

        seedDigitalBook("Design of Steel Structures", "N. Subramanian", 
            "A practical guide to the analysis and design of structural steel members and connections.", 
            "https://images.unsplash.com/photo-1541888946425-d81bb19240f5?w=400", "AVAILABLE", 
            "Civil Engineering", "https://www.pdf995.com/samples/pdf.pdf");

        System.out.println("Digital seeding check complete.");
    }

    private void seedDigitalBook(String title, String author, String desc, String url, String status, String cat, String pdfUrl) {
        if (bookRepository.findByTitleAndAuthor(title, author).isEmpty()) {
            Book book = new Book();
            book.setTitle(title);
            book.setAuthor(author);
            book.setDescription(desc);
            book.setImageUrl(url);
            book.setStatus(status);
            book.setCategory(cat);
            book.setFormat("DIGITAL");
            book.setPdfUrl(pdfUrl);
            book.setTotalQuantity(1);
            book.setAvailableQuantity(1);
            bookRepository.save(book);
            System.out.println("Digital book seeded: " + title);
        }
    }

    private void saveBook(String title, String author, String desc, String url, String status, String cat) {
        Book book = new Book();
        book.setTitle(title);
        book.setAuthor(author);
        book.setDescription(desc);
        book.setImageUrl(url);
        book.setStatus(status);
        book.setCategory(cat);
        bookRepository.save(book);
    }
}

