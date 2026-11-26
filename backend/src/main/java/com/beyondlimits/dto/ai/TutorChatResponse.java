package com.beyondlimits.dto.ai;

import java.util.List;

public class TutorChatResponse {
    private String aiMessage;
    private boolean isQuiz;
    private List<QuizQuestionDto> quizQuestions;

    public TutorChatResponse() {}

    public TutorChatResponse(String aiMessage) {
        this.aiMessage = aiMessage;
        this.isQuiz = false;
    }

    public String getAiMessage() {
        return aiMessage;
    }

    public void setAiMessage(String aiMessage) {
        this.aiMessage = aiMessage;
    }

    public boolean isQuiz() {
        return isQuiz;
    }

    public void setQuiz(boolean quiz) {
        isQuiz = quiz;
    }

    public List<QuizQuestionDto> getQuizQuestions() {
        return quizQuestions;
    }

    public void setQuizQuestions(List<QuizQuestionDto> quizQuestions) {
        this.quizQuestions = quizQuestions;
    }
}
