package com.collabcode.backend.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.collabcode.backend.dto.ExecuteRequest;
import com.collabcode.backend.dto.ExecuteResponse;
import com.collabcode.backend.service.ExecutionService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/execute")
@RequiredArgsConstructor
@CrossOrigin(origins = "http://localhost:3000")
public class ExecutionController {

    private final ExecutionService executionService;

    @PostMapping
    public ResponseEntity<ExecuteResponse> execute(
            @Valid @RequestBody ExecuteRequest request) {
        return ResponseEntity.ok(executionService.execute(request));
    }
}