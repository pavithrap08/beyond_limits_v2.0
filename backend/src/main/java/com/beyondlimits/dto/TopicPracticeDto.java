package com.beyondlimits.dto;

public class TopicPracticeDto {
    private String topic;
    private String courseId;
    private String lessonId;
    private int masteryPercentage;
    private int incorrectCount;
    private String diagnosisReason;
    private String suggestedAction;

    public TopicPracticeDto() {}

    public TopicPracticeDto(String topic, String courseId, String lessonId, int masteryPercentage,
                            int incorrectCount, String diagnosisReason, String suggestedAction) {
        this.topic = topic;
        this.courseId = courseId;
        this.lessonId = lessonId;
        this.masteryPercentage = masteryPercentage;
        this.incorrectCount = incorrectCount;
        this.diagnosisReason = diagnosisReason;
        this.suggestedAction = suggestedAction;
    }

    public String getTopic() { return topic; }
    public void setTopic(String topic) { this.topic = topic; }

    public String getCourseId() { return courseId; }
    public void setCourseId(String courseId) { this.courseId = courseId; }

    public String getLessonId() { return lessonId; }
    public void setLessonId(String lessonId) { this.lessonId = lessonId; }

    public int getMasteryPercentage() { return masteryPercentage; }
    public void setMasteryPercentage(int masteryPercentage) { this.masteryPercentage = masteryPercentage; }

    public int getIncorrectCount() { return incorrectCount; }
    public void setIncorrectCount(int incorrectCount) { this.incorrectCount = incorrectCount; }

    public String getDiagnosisReason() { return diagnosisReason; }
    public void setDiagnosisReason(String diagnosisReason) { this.diagnosisReason = diagnosisReason; }

    public String getSuggestedAction() { return suggestedAction; }
    public void setSuggestedAction(String suggestedAction) { this.suggestedAction = suggestedAction; }
}
