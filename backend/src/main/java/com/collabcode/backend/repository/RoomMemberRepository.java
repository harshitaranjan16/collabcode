package com.collabcode.backend.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.collabcode.backend.model.Room;
import com.collabcode.backend.model.RoomMember;
import com.collabcode.backend.model.User;

public interface RoomMemberRepository extends JpaRepository<RoomMember, Long> {
    List<RoomMember> findByUser(User user);
    List<RoomMember> findByRoom(Room room);
    Optional<RoomMember> findByRoomAndUser(Room room, User user);
    boolean existsByRoomAndUser(Room room, User user);
}