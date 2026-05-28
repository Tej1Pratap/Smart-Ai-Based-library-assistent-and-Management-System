package com.library.assistant.service;

import com.library.assistant.model.Borrowing;
import com.library.assistant.repository.BorrowingRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import java.util.List;

@Service
public class FineService {

    @Autowired
    private BorrowingRepository borrowingRepository;

    private static final double FINE_RATE_PER_DAY = 1.0;

    /**
     * Calculates the fine for a specific borrowing record based on the due date.
     * Only applies if the book is still ACTIVE or already RETURNED but was late.
     */
    public double calculateFine(Borrowing borrowing) {
        if ("DIGITAL".equals(borrowing.getBook().getFormat())) {
            return 0.0;
        }

        LocalDateTime calculateUntil = borrowing.getReturnDate() != null 
                ? borrowing.getReturnDate() 
                : LocalDateTime.now();

        if (calculateUntil.isAfter(borrowing.getDueDate())) {
            long daysOverdue = ChronoUnit.DAYS.between(borrowing.getDueDate(), calculateUntil);
            return daysOverdue * FINE_RATE_PER_DAY;
        }
        return 0.0;
    }

    /**
     * Periodically updates the fine amounts for all ACTIVE borrowings in the database.
     * This can be run daily at midnight.
     */
    @Scheduled(cron = "0 0 0 * * *")
    public void updateActiveFines() {
        List<Borrowing> activeBorrowings = borrowingRepository.findByStatus("ACTIVE");
        for (Borrowing b : activeBorrowings) {
            double currentFine = calculateFine(b);
            if (currentFine > 0) {
                b.setFineAmount(currentFine);
                borrowingRepository.save(b);
            }
        }
    }
    
    public void markAsPaid(Long borrowingId) {
        borrowingRepository.findById(borrowingId).ifPresent(b -> {
            b.setFinePaid(true);
            b.setFineAmount(0.0); // Or keep it but mark as paid
            borrowingRepository.save(b);
        });
    }
}
