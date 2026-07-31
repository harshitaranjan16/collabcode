package com.collabcode.backend.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ExecuteResponse {

    private String stdout;
    private String stderr;
    private String compileOutput;
    private String status;
    private Double time;
    private Integer memory;
}