package com.collabcode.backend.service;

import java.io.BufferedReader;
import java.io.InputStream;
import java.io.InputStreamReader;
import java.io.OutputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.concurrent.TimeUnit;

import org.springframework.stereotype.Service;

import com.collabcode.backend.dto.ExecuteRequest;
import com.collabcode.backend.dto.ExecuteResponse;

@Service
public class ExecutionService {

    public ExecuteResponse execute(ExecuteRequest request) {
        try {
            return switch (request.getLanguageId()) {
                case 63 -> runJavaScript(request.getCode(), request.getStdin());
                case 71 -> runPython(request.getCode(), request.getStdin());
                case 62 -> runJava(request.getCode(), request.getStdin());
                default -> runJavaScript(request.getCode(), request.getStdin());
            };
        } catch (Exception e) {
            return ExecuteResponse.builder()
                .stderr("Execution error: " + e.getMessage())
                .status("Error")
                .stdout("")
                .compileOutput("")
                .build();
        }
    }

    // ── JavaScript via Node.js ──────────────────────────────────
    private ExecuteResponse runJavaScript(String code, String stdin)
            throws Exception {
        // Write code to a temp file
        Path tempFile = Files.createTempFile("collabcode_", ".js");
        Files.writeString(tempFile, code);

        ProcessBuilder pb = new ProcessBuilder("node", tempFile.toString());
        pb.redirectErrorStream(false);

        return runProcess(pb, stdin, tempFile);
    }

    // ── Python ─────────────────────────────────────────────────
    private ExecuteResponse runPython(String code, String stdin)
        throws Exception {
    Path tempFile = Files.createTempFile("collabcode_", ".py");
    Files.writeString(tempFile, code);

    // Try python first, then python3
    String pythonCmd = "python";
    try {
        Process test = new ProcessBuilder("python", "--version")
            .start();
        test.waitFor(3, TimeUnit.SECONDS);
        if (test.exitValue() != 0) {
            pythonCmd = "python3";
        }
    } catch (Exception e) {
        pythonCmd = "python3";
    }

    ProcessBuilder pb = new ProcessBuilder(pythonCmd, tempFile.toString());
    pb.redirectErrorStream(false);

    return runProcess(pb, stdin, tempFile);
}

    // ── Java ───────────────────────────────────────────────────
    private ExecuteResponse runJava(String code, String stdin)
            throws Exception {
        // Extract class name from code
        String className = "Main";
        if (code.contains("public class ")) {
            String[] parts = code.split("public class ");
            if (parts.length > 1) {
                className = parts[1].split("[\\s{]")[0].trim();
            }
        }

        // Write to file named after the class
        Path tempDir  = Files.createTempDirectory("collabcode_java_");
        Path javaFile = tempDir.resolve(className + ".java");
        Files.writeString(javaFile, code);

        // Compile first
        ProcessBuilder compilePb = new ProcessBuilder(
            "javac", javaFile.toString());
        compilePb.directory(tempDir.toFile());
        compilePb.redirectErrorStream(true);

        Process compileProcess = compilePb.start();
        String compileOutput = readStream(
            compileProcess.getInputStream());
        compileProcess.waitFor(10, TimeUnit.SECONDS);

        if (compileProcess.exitValue() != 0) {
            return ExecuteResponse.builder()
                .stdout("")
                .stderr("")
                .compileOutput(compileOutput)
                .status("Compile Error")
                .build();
        }

        // Run the compiled class
        ProcessBuilder runPb = new ProcessBuilder("java", className);
        runPb.directory(tempDir.toFile());
        runPb.redirectErrorStream(false);

        return runProcess(runPb, stdin, null);
    }

    // ── Shared process runner ───────────────────────────────────
    private ExecuteResponse runProcess(ProcessBuilder pb,
                                       String stdin,
                                       Path tempFile)
            throws Exception {
        pb.redirectErrorStream(false);
        Process process = pb.start();

        // Send stdin if provided
        if (stdin != null && !stdin.isBlank()) {
            try (OutputStream os = process.getOutputStream()) {
                os.write(stdin.getBytes());
                os.flush();
            }
        } else {
            process.getOutputStream().close();
        }

        // Read stdout and stderr
        String stdout = readStream(process.getInputStream());
        String stderr = readStream(process.getErrorStream());

        // Wait max 10 seconds
        boolean finished = process.waitFor(10, TimeUnit.SECONDS);

        // Clean up temp file
        if (tempFile != null) {
            try { Files.deleteIfExists(tempFile); }
            catch (Exception ignored) {}
        }

        if (!finished) {
            process.destroyForcibly();
            return ExecuteResponse.builder()
                .stdout(stdout)
                .stderr("Time limit exceeded (10 seconds)")
                .compileOutput("")
                .status("Time Limit Exceeded")
                .build();
        }

        int exitCode = process.exitValue();
        String status = exitCode == 0 ? "Accepted" : "Runtime Error";

        return ExecuteResponse.builder()
            .stdout(stdout)
            .stderr(stderr)
            .compileOutput("")
            .status(status)
            .time(null)
            .memory(null)
            .build();
    }

    // ── Read an InputStream fully into a String ─────────────────
    private String readStream(InputStream is) throws Exception {
        StringBuilder sb = new StringBuilder();
        try (BufferedReader reader = new BufferedReader(
                new InputStreamReader(is))) {
            String line;
            while ((line = reader.readLine()) != null) {
                sb.append(line).append("\n");
            }
        }
        return sb.toString();
    }
}