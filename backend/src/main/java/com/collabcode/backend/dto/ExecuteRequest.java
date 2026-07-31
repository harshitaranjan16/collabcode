package com.collabcode.backend.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class ExecuteRequest {

    @NotBlank(message = "Code is required")
    private String code;

    private Integer languageId = 63;

    private String stdin = "";
}