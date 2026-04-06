package com.eduprajna.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import com.eduprajna.entity.Refund;
import java.util.List;

public interface RefundRepository extends JpaRepository<Refund, Long> {
    
    @Query("SELECT r FROM Refund r JOIN FETCH r.returnRequest rr JOIN FETCH rr.order o JOIN FETCH o.user ORDER BY r.createdAt DESC")
    List<Refund> findAllWithDetails();
    
    List<Refund> findByRefundStatusOrderByCreatedAtDesc(String refundStatus);
}
