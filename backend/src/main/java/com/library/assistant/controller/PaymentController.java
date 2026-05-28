package com.library.assistant.controller;

import com.library.assistant.model.Borrowing;
import com.library.assistant.repository.BorrowingRepository;
import com.razorpay.Order;
import com.razorpay.RazorpayClient;
import com.razorpay.RazorpayException;
import com.razorpay.Utils;
import org.json.JSONObject;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/payments")
@CrossOrigin(origins = "*")
public class PaymentController {

    @Value("${razorpay.key.id}")
    private String razorpayKeyId;

    @Value("${razorpay.key.secret}")
    private String razorpayKeySecret;

    @Autowired
    private BorrowingRepository borrowingRepository;

    @PostMapping("/create-order")
    public ResponseEntity<?> createOrder(@RequestBody Map<String, Object> data) {
        try {
            Long borrowingId = Long.valueOf(data.get("borrowingId").toString());
            Optional<Borrowing> borrowingOpt = borrowingRepository.findById(borrowingId);
            
            if (borrowingOpt.isEmpty()) {
                return ResponseEntity.badRequest().body(Map.of("error", "Borrowing record not found"));
            }
            
            Borrowing borrowing = borrowingOpt.get();
            double fineAmount = borrowing.getFineAmount();
            
            if (fineAmount <= 0) {
                return ResponseEntity.badRequest().body(Map.of("error", "No fine to pay"));
            }

            RazorpayClient razorpay = new RazorpayClient(razorpayKeyId, razorpayKeySecret);

            JSONObject orderRequest = new JSONObject();
            orderRequest.put("amount", (int) (fineAmount * 100)); // amount in paise
            orderRequest.put("currency", "INR");
            orderRequest.put("receipt", "receipt_" + borrowingId);

            Order order = razorpay.orders.create(orderRequest);

            return ResponseEntity.ok(Map.of(
                "orderId", order.get("id"),
                "amount", fineAmount,
                "keyId", razorpayKeyId
            ));
            
        } catch (RazorpayException e) {
            return ResponseEntity.status(500).body(Map.of("error", "Error creating Razorpay order: " + e.getMessage()));
        }
    }

    @PostMapping("/verify")
    public ResponseEntity<?> verifyPayment(@RequestBody Map<String, String> data) {
        try {
            String razorpayOrderId = data.get("razorpay_order_id");
            String razorpayPaymentId = data.get("razorpay_payment_id");
            String razorpaySignature = data.get("razorpay_signature");
            Long borrowingId = Long.valueOf(data.get("borrowingId"));

            JSONObject options = new JSONObject();
            options.put("razorpay_order_id", razorpayOrderId);
            options.put("razorpay_payment_id", razorpayPaymentId);
            options.put("razorpay_signature", razorpaySignature);

            boolean isValid = Utils.verifyPaymentSignature(options, razorpayKeySecret);

            if (isValid) {
                Optional<Borrowing> borrowingOpt = borrowingRepository.findById(borrowingId);
                if (borrowingOpt.isPresent()) {
                    Borrowing borrowing = borrowingOpt.get();
                    borrowing.setFinePaid(true);
                    borrowing.setPaymentId(razorpayPaymentId);
                    borrowing.setFinePaidDate(LocalDateTime.now());
                    // Not setting fineAmount to 0 so we can show it in history!
                    borrowingRepository.save(borrowing);
                    
                    return ResponseEntity.ok(Map.of("success", true, "message", "Payment verified and recorded"));
                }
                return ResponseEntity.badRequest().body(Map.of("error", "Borrowing record not found"));
            } else {
                return ResponseEntity.badRequest().body(Map.of("error", "Invalid payment signature"));
            }
        } catch (RazorpayException e) {
            return ResponseEntity.status(500).body(Map.of("error", "Payment verification failed: " + e.getMessage()));
        }
    }
}
