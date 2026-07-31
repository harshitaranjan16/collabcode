package com.collabcode.backend.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.collabcode.backend.model.Room;
import com.collabcode.backend.model.User;

public interface RoomRepository extends JpaRepository<Room, Long> {
    List<Room> findByOwner(User owner);
    Optional<Room> findByInviteCode(String inviteCode);
}