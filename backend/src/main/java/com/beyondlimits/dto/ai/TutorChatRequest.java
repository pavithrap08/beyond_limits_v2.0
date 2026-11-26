package com.beyondlimits.dto.ai;

import java.util.List;

public class TutorChatRequest {
    private String userMessage;
    private List<TutorMessageDto> conversationHistory;
    private String learningMode; // BEGINNER, EASY, INTERMEDIATE, ADVANCED
    private String lessonTitle;
    private String lessonContent;
    private String actionType; // SIMPLIFY, EXAMPLE, STEP_BY_STEP, SUMMARIZE, QUIZ, HINT

    public TutorChatRequest() {}

    public String getUserMessage() {
        return userMessage;
    }

    public void setUserMessage(String userMessage) {
        this.userMessage = userMessage;
    }

    public List<TutorMessageDto> getConversationHistory() {
        return conversationHistory;
    }

    public void setConversationHistory(List<TutorMessageDto> conversationHistory) {
        this.conversationHistory = conversationHistory;
    }

    public String getLearningMode() {
        return learningMode;
    }

    public void setLearningMode(String learningMode) {
        this.learningMode = learningMode;
    }

    public String getLessonTitle() {
        return lessonTitle;
    }

    public void setLessonTitle(String lessonTitle) {
        this.lessonTitle = lessonTitle;
    }

    public String getLessonContent() {
        return lessonContent;
    }

    public void setLessonContent(String lessonContent) {
        this.lessonContent = lessonContent;
    }

    public String getActionType() {
        return actionType;
    }

    public void setActionType(String actionType) {
        this.actionType = actionType;
    }
}
