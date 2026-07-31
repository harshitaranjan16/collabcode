package com.collabcode.backend.controller;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.collabcode.backend.dto.CreateRoomRequest;
import com.collabcode.backend.dto.JoinRoomRequest;
import com.collabcode.backend.dto.RoomResponse;
import com.collabcode.backend.service.RoomService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/rooms")
@RequiredArgsConstructor
@CrossOrigin(origins = "http://localhost:3000")
public class RoomController {
    private final RoomService roomService;

    private String getCurrentUserEmail() {
        return SecurityContextHolder.getContext()
                .getAuthentication().getName();
    }

    @PostMapping
    public ResponseEntity<RoomResponse> createRoom(
            @Valid @RequestBody CreateRoomRequest request) {
        return ResponseEntity.ok(
            roomService.createRoom(request, getCurrentUserEmail()));
    }

    @GetMapping
    public ResponseEntity<List<RoomResponse>> getMyRooms() {
        return ResponseEntity.ok(
            roomService.getMyRooms(getCurrentUserEmail()));
    }
    @GetMapping("/{roomId}")
    public ResponseEntity<RoomResponse> getRoomById(
            @PathVariable Long roomId) {
        return ResponseEntity.ok(
            roomService.getRoomById(roomId, getCurrentUserEmail()));
    }

    @PostMapping("/join")
    public ResponseEntity<RoomResponse> joinRoom(
            @Valid @RequestBody JoinRoomRequest request) {
        return ResponseEntity.ok(
            roomService.joinRoom(request, getCurrentUserEmail()));
    }

    @DeleteMapping("/{roomId}")
    public ResponseEntity<Void> deleteRoom(@PathVariable Long roomId) {
        roomService.deleteRoom(roomId, getCurrentUserEmail());
        return ResponseEntity.noContent().build();
    }
    @PostMapping("/{roomId}/save")
public ResponseEntity<Void> saveCode(
        @PathVariable Long roomId,
        @RequestBody java.util.Map<String, String> body) {
    roomService.saveCode(roomId,
        body.get("code"),
        getCurrentUserEmail());
    return ResponseEntity.ok().build();
}

}