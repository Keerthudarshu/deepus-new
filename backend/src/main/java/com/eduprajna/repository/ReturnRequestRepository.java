package com.eduprajna.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import com.eduprajna.entity.ReturnRequest;
import com.eduprajna.entity.User;

public interface ReturnRequestRepository extends JpaRepository<ReturnRequest, Long> {
    List<ReturnRequest> findByOrder_UserOrderByRequestedAtDesc(User user);
    
    @Query("SELECT r FROM ReturnRequest r LEFT JOIN FETCH r.order o LEFT JOIN FETCH o.user ORDER BY r.requestedAt DESC")
    List<ReturnRequest> findAllWithOrder();
}
