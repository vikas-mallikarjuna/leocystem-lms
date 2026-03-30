package com.leocystem.repository;

import com.leocystem.entity.Role;
import com.leocystem.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Long> {

    Optional<User> findByEmail(String email);

    @Modifying
    @Query("UPDATE User u SET u.role = :role WHERE u.email = :email")
    void updateRoleByEmail(String email, Role role);
}