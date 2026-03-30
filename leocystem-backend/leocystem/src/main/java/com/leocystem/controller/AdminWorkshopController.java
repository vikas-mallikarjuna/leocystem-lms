package com.leocystem.controller;

import com.leocystem.entity.Workshop;
import com.leocystem.service.WorkshopService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin/workshops")
@RequiredArgsConstructor
public class AdminWorkshopController {

    private final WorkshopService workshopService;

    @GetMapping
    public List<Workshop> getAllWorkshops() {
        return workshopService.getAllWorkshops();
    }

    @PostMapping
    public Workshop createWorkshop(@RequestBody WorkshopRequest request) {
        return workshopService.createWorkshop(
                request.getTitle(),
                request.getVideoUrl(),
                request.getPrice()
        );
    }

    @DeleteMapping("/{id}")
    public void deleteWorkshop(@PathVariable Long id) {
        workshopService.deleteWorkshop(id);
    }

    public static class WorkshopRequest {
        private String title;
        private String videoUrl;
        private Double price;

        public String getTitle() { return title; }
        public void setTitle(String title) { this.title = title; }
        public String getVideoUrl() { return videoUrl; }
        public void setVideoUrl(String videoUrl) { this.videoUrl = videoUrl; }
        public Double getPrice() { return price; }
        public void setPrice(Double price) { this.price = price; }
    }
}
