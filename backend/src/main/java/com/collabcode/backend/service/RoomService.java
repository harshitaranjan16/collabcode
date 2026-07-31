package com.collabcode.backend.service;

import java.util.List;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.collabcode.backend.dto.CreateRoomRequest;
import com.collabcode.backend.dto.JoinRoomRequest;
import com.collabcode.backend.dto.RoomResponse;
import com.collabcode.backend.model.Room;
import com.collabcode.backend.model.RoomMember;
import com.collabcode.backend.model.User;
import com.collabcode.backend.repository.RoomMemberRepository;
import com.collabcode.backend.repository.RoomRepository;
import com.collabcode.backend.repository.UserRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class RoomService {
    private final RoomRepository roomRepository;
    private final RoomMemberRepository roomMemberRepository;
    private final UserRepository userRepository;

    @Transactional
    public RoomResponse createRoom(CreateRoomRequest request, String email) {
        User user = getUserByEmail(email);
        Room room = Room.builder()
                .name(request.getName())
                .language(request.getLanguage())
                .owner(user)
                .build();
        Room saved = roomRepository.save(room);
        RoomMember member = RoomMember.builder()
                .room(saved)
                .user(user)
                .role(RoomMember.Role.OWNER)
                .build();
                roomMemberRepository.save(member);
        return toResponse(saved, 1);
    }

    public List<RoomResponse> getMyRooms(String email) {
        User user = getUserByEmail(email);
        return roomMemberRepository.findByUser(user).stream()
                .map(rm -> {
                    int count = roomMemberRepository.findByRoom(rm.getRoom()).size();
                    return toResponse(rm.getRoom(), count);
                })
                .collect(Collectors.toList());
    }

    public RoomResponse getRoomById(Long roomId, String email) {
        User user = getUserByEmail(email);
        Room room = roomRepository.findById(roomId)
                .orElseThrow(() -> new RuntimeException("Room not found"));
        if (!roomMemberRepository.existsByRoomAndUser(room, user)) {
            throw new RuntimeException("Access denied");
        }
        int count = roomMemberRepository.findByRoom(room).size();
        return toResponse(room, count);
    }

    @Transactional
    public RoomResponse joinRoom(JoinRoomRequest request, String email) {
        User user = getUserByEmail(email);
        Room room = roomRepository.findByInviteCode(request.getInviteCode())
                .orElseThrow(() -> new RuntimeException("Invalid invite code"));
        if (roomMemberRepository.existsByRoomAndUser(room, user)) {
            throw new RuntimeException("Already a member of this room");
        }
        RoomMember member = RoomMember.builder()
                .room(room).user(user)
                .role(RoomMember.Role.MEMBER)
                .build();
        roomMemberRepository.save(member);
        int count = roomMemberRepository.findByRoom(room).size();
        return toResponse(room, count);
    }

    @Transactional
    public void deleteRoom(Long roomId, String email) {
        User user = getUserByEmail(email);
        Room room = roomRepository.findById(roomId)
                .orElseThrow(() -> new RuntimeException("Room not found"));
        RoomMember member = roomMemberRepository.findByRoomAndUser(room, user)
                .orElseThrow(() -> new RuntimeException("Access denied"));
        if (member.getRole() != RoomMember.Role.OWNER) {
            throw new RuntimeException("Only the owner can delete this room");
        }
        roomMemberRepository.deleteAll(roomMemberRepository.findByRoom(room));
        roomRepository.delete(room);
    }

    private User getUserByEmail(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));
    }

    private RoomResponse toResponse(Room room, int memberCount) {
        return RoomResponse.builder()
                .id(room.getId())
                .name(room.getName())
                .language(room.getLanguage())
                .inviteCode(room.getInviteCode())
                .ownerUsername(room.getOwner().getUsername())
                .ownerId(room.getOwner().getId())
                .createdAt(room.getCreatedAt())
                .memberCount(memberCount)
                .build();
                .lastCode(room.getLastCode())
    }
    public void saveCode(Long roomId, String code, String email) {
    User user = getUserByEmail(email);
    Room room = roomRepository.findById(roomId)
        .orElseThrow(() -> new RuntimeException("Room not found"));
    if (!roomMemberRepository.existsByRoomAndUser(room, user)) {
        throw new RuntimeException("Access denied");
    }
    room.setLastCode(code);
    roomRepository.save(room);
}
}