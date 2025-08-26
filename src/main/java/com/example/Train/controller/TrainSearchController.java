package com.example.Train.controller;

import com.example.Train.entity.TrainSchedule;
import com.example.Train.service.TrainSearchService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/search")
@CrossOrigin

public class TrainSearchController {
    private TrainSearchService trainSearchService;
    private TrainSearchController(TrainSearchService trainSearchService){
        this.trainSearchService=trainSearchService;

    }
    @GetMapping("/by-code")
    public List<TrainSchedule> findTrainByStationCode(@RequestParam String sourceCode,@RequestParam String destinationCode){
        List<String> list = List.of("Apple", "Banana", "Cherry");
        //return list;
        return trainSearchService.findTrainByStationCode(sourceCode.toUpperCase(),destinationCode.toUpperCase());
    }
    @GetMapping("/by-name")
    public List<TrainSchedule> findTrainByStationName(@RequestParam String sourceName,@RequestParam String destinationName){
        return trainSearchService.findTrainByStationName(sourceName.toUpperCase(),destinationName.toUpperCase());
    }
}
