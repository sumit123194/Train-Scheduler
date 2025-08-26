package com.example.Train.repo;

import com.example.Train.entity.TrainSchedule;
import org.springframework.data.domain.Example;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

//public class TrainScheduleRepository {
    @Repository
    public interface TrainScheduleRepository extends JpaRepository<TrainSchedule,Long> {

    List<TrainSchedule> findBySource_StationCodeAndDestination_StationCode(String sourceCode, String destinationCode);

    List<TrainSchedule> findBySource_StationNameAndDestination_StationName(String sourceName, String destinationName);
}

