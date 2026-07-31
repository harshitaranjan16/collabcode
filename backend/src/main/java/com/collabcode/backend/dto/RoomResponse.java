package com.collabcode.backend.dto;
private String lastCode;
import java.time.LocalDateTime;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class RoomResponse {
    private Long id;
    private String name;
    private String language;
    private String inviteCode;
    private String ownerUsername;
    private Long ownerId;
    private LocalDateTime createdAt;
    private int memberCount;
}