package com.eduprajna.repository;

import com.eduprajna.entity.CancelledOrderDetails;
import com.eduprajna.entity.Order;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface CancelledOrderDetailsRepository extends JpaRepository<CancelledOrderDetails, Long> {
    Optional<CancelledOrderDetails> findByOrder(Order order);
    Optional<CancelledOrderDetails> findByOrderId(Long orderId);
    
    @Query("SELECT c FROM CancelledOrderDetails c ORDER BY c.cancelledAt DESC")
    List<CancelledOrderDetails> findAllOrdered();
    
    @Query("SELECT c FROM CancelledOrderDetails c WHERE c.refundStatus = :status ORDER BY c.cancelledAt DESC")
    List<CancelledOrderDetails> findByRefundStatus(String status);
    
    @Query("SELECT c FROM CancelledOrderDetails c WHERE c.order.user.email = :email ORDER BY c.cancelledAt DESC")
    List<CancelledOrderDetails> findByUserEmail(String email);
}
