package com.beyondlimits.controller;

import com.beyondlimits.model.PeerPost;
import com.beyondlimits.repository.PeerPostRepository;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.*;

@RestController
@RequestMapping("/api/peer-posts")
public class PeerPostController {

    private final PeerPostRepository peerPostRepository;
    private final ObjectMapper objectMapper;

    public PeerPostController(PeerPostRepository peerPostRepository, ObjectMapper objectMapper) {
        this.peerPostRepository = peerPostRepository;
        this.objectMapper = objectMapper;
    }

    @GetMapping
    public ResponseEntity<List<Map<String, Object>>> getAllPosts() {
        List<PeerPost> posts = peerPostRepository.findAllByOrderByCreatedAtDesc();
        List<Map<String, Object>> result = new ArrayList<>();
        for (PeerPost p : posts) {
            result.add(toDto(p));
        }
        return ResponseEntity.ok(result);
    }

    @PostMapping
    public ResponseEntity<Map<String, Object>> createPost(@RequestBody Map<String, Object> body) {
        PeerPost post = new PeerPost();
        String id = body.get("id") != null ? String.valueOf(body.get("id")) : "p-" + System.currentTimeMillis();
        post.setId(id);
        post.setAuthor(String.valueOf(body.getOrDefault("author", "Kindred Member")));
        post.setAvatar(String.valueOf(body.getOrDefault("avatar", "🌟")));
        post.setBadge(String.valueOf(body.getOrDefault("badge", "Kindred Member")));
        post.setTopic(String.valueOf(body.getOrDefault("topic", "daily")));
        post.setText(String.valueOf(body.getOrDefault("text", "")));
        post.setTimeLabel(String.valueOf(body.getOrDefault("time", "Just now")));
        post.setHugCount(0);
        post.setHearCount(0);
        post.setCheerCount(0);
        post.setProudCount(0);
        post.setRepliesJson("[]");
        post.setCreatedAt(LocalDateTime.now());
        post = peerPostRepository.save(post);
        return ResponseEntity.ok(toDto(post));
    }

    @PostMapping("/{id}/reply")
    public ResponseEntity<?> addReply(@PathVariable String id, @RequestBody Map<String, Object> replyBody) {
        Optional<PeerPost> opt = peerPostRepository.findById(id);
        if (opt.isEmpty()) {
            return ResponseEntity.notFound().build();
        }
        PeerPost post = opt.get();
        List<Map<String, Object>> replies = parseReplies(post.getRepliesJson());
        Map<String, Object> reply = new LinkedHashMap<>();
        reply.put("id", replyBody.getOrDefault("id", "rep-" + System.currentTimeMillis()));
        reply.put("author", replyBody.getOrDefault("author", "Kindred Peer"));
        reply.put("badge", replyBody.getOrDefault("badge", "Kindred Member"));
        reply.put("text", replyBody.getOrDefault("text", ""));
        reply.put("time", replyBody.getOrDefault("time", "Just now"));
        replies.add(reply);

        try {
            post.setRepliesJson(objectMapper.writeValueAsString(replies));
        } catch (Exception ignored) {}
        post = peerPostRepository.save(post);
        return ResponseEntity.ok(toDto(post));
    }

    @PostMapping("/{id}/react")
    public ResponseEntity<?> toggleReaction(@PathVariable String id, @RequestBody Map<String, Object> body) {
        Optional<PeerPost> opt = peerPostRepository.findById(id);
        if (opt.isEmpty()) {
            return ResponseEntity.notFound().build();
        }
        PeerPost post = opt.get();
        String reaction = String.valueOf(body.getOrDefault("reaction", ""));
        int delta = Boolean.TRUE.equals(body.get("remove")) ? -1 : 1;
        switch (reaction) {
            case "hug" -> post.setHugCount(Math.max(0, post.getHugCount() + delta));
            case "hear" -> post.setHearCount(Math.max(0, post.getHearCount() + delta));
            case "cheer" -> post.setCheerCount(Math.max(0, post.getCheerCount() + delta));
            case "proud" -> post.setProudCount(Math.max(0, post.getProudCount() + delta));
            default -> {}
        }
        post = peerPostRepository.save(post);
        return ResponseEntity.ok(toDto(post));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deletePost(@PathVariable String id) {
        if (peerPostRepository.existsById(id)) {
            peerPostRepository.deleteById(id);
        }
        return ResponseEntity.ok(Map.of("deleted", true, "id", id));
    }

    private List<Map<String, Object>> parseReplies(String json) {
        if (json == null || json.isBlank()) return new ArrayList<>();
        try {
            return objectMapper.readValue(json, new TypeReference<>() {});
        } catch (Exception e) {
            return new ArrayList<>();
        }
    }

    private Map<String, Object> toDto(PeerPost p) {
        Map<String, Object> dto = new LinkedHashMap<>();
        dto.put("id", p.getId());
        dto.put("author", p.getAuthor());
        dto.put("avatar", p.getAvatar());
        dto.put("badge", p.getBadge());
        dto.put("topic", p.getTopic());
        dto.put("text", p.getText());
        dto.put("time", p.getTimeLabel() != null ? p.getTimeLabel() : "Recently");
        dto.put("reactions", Map.of(
                "hug", p.getHugCount(),
                "hear", p.getHearCount(),
                "cheer", p.getCheerCount(),
                "proud", p.getProudCount()
        ));
        dto.put("myReactions", Collections.emptyList());
        dto.put("replies", parseReplies(p.getRepliesJson()));
        return dto;
    }
}
