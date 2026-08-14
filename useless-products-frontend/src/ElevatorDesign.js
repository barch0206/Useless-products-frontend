import React, { useState } from 'react';
import './ElevatorDesign.css';

const elevatorDesignCode = String.raw`#include <bits/stdc++.h>
using namespace std;

// Define direction enums
enum class Direction { UP, DOWN, IDLE };

// Define strategy enums
enum class MovementStrategy { NORMAL, CHAOTIC };
enum class DispatchStrategy { BEST, WORST };

class Elevator {
    int elevatorId;
    int floor;
    Direction direction;
    set<int> requests;
    MovementStrategy strategy; // Strategy chosen via parameter!

public:
    Elevator(int id, MovementStrategy strat) {
        elevatorId = id;
        floor = 0;
        direction = Direction::IDLE;
        requests = {};
        strategy = strat;
    }
    
    int getId() const { return elevatorId; }
    int getFloor() const { return floor; }    
    Direction getDirection() const { return direction; }
    
    void addFloor(int floorId) { requests.insert(floorId); }
    void removeFloor(int floorId) { requests.erase(floorId); }
    
    void tick() {
        // Switch behavior based on the strategy parameter
        if (strategy == MovementStrategy::NORMAL) {
            tickNormal();
        } else if (strategy == MovementStrategy::CHAOTIC) {
            tickChaotic();
        }
    }

private:
    void tickNormal() {
        if(requests.count(floor)){
            requests.erase(floor);
            cout<<"  [Door] Elevator "<<elevatorId<<" opened at floor "<<floor<<endl;
            if(requests.empty()) direction = Direction::IDLE;
            return;
        }
        if(requests.empty()){
            direction = Direction::IDLE;
            return;
        }
        if(direction == Direction::IDLE){
            int targetFloor = *requests.begin();
            direction = (targetFloor > floor) ? Direction::UP : Direction::DOWN;
        }
        
        if(direction == Direction::UP){
            if(floor < 9) { floor++; cout<<"  [Move] Elevator "<<elevatorId<<" went UP to floor "<<floor<<endl; }
            else { direction = Direction::DOWN; floor--; }
        }
        else if(direction == Direction::DOWN){
            if(floor > 0) { floor--; cout<<"  [Move] Elevator "<<elevatorId<<" went DOWN to floor "<<floor<<endl; }
            else { direction = Direction::UP; floor++; }
        }
    }

    void tickChaotic() {
        if(requests.count(floor)){
            requests.erase(floor);
            cout<<"  [Door] Chaotic Elevator "<<elevatorId<<" reluctantly opened at floor "<<floor<<endl;
            if(requests.empty()) direction = Direction::IDLE;
            return;
        }
        if(requests.empty()){
            direction = Direction::IDLE;
            return;
        }
        
        // Always targets the FARTHEST floor <- hehe
        int maxDist = -1, targFloor = floor;
        for(auto &reqFloor : requests){
            if(abs(floor - reqFloor) > maxDist){
                maxDist = abs(floor - reqFloor);
                targFloor = reqFloor;
            }
        }
        
        direction = (targFloor < floor) ? Direction::DOWN : Direction::UP;
        
        if(direction == Direction::UP) {
            floor++;
            cout<<"  [Chaotic Move] Elevator "<<elevatorId<<" lurched UP to floor "<<floor<<endl;
        } else {
            floor--;
            cout<<"  [Chaotic Move] Elevator "<<elevatorId<<" dropped DOWN to floor "<<floor<<endl;
        }
    }
};


class ElevatorController {
    vector<Elevator> elevators;
    DispatchStrategy dispatchStrategy; // Strategy chosen via parameter!

public:
    ElevatorController(int numElevators, DispatchStrategy dStrat, MovementStrategy mStrat) {
        dispatchStrategy = dStrat;
        for(int i = 1; i <= numElevators; i++){
            elevators.push_back(Elevator(i, mStrat));
        }
    }
    
    int getDistance(Direction dir1, int floor1, Direction dir2, int floor2){
        if(dir1 == Direction::UP){
            if(dir2 == Direction::UP) return (floor1 >= floor2) ? floor1 - floor2 : 100 + abs(floor1 - floor2);
            else if(dir2 == Direction::IDLE) return abs(floor1 - floor2);
            else return 10 + floor1 + floor2;
        } else {
            if(dir2 == Direction::DOWN) return (floor1 <= floor2) ? floor2 - floor1 : 100 + floor1 - floor2;
            else if(dir2 == Direction::IDLE) return abs(floor1 - floor2);
            else return 10 + floor1 + floor2;
        }
    }
    
    void callElevator(int floor, Direction dir){
        if(floor < 0 || floor > 9) {
            cout << "Elevator call failed: invalid floor\n";
            return;
        }
        
        int bestElevatorIdx = -1;
        int targetMetric = (dispatchStrategy == DispatchStrategy::BEST) ? 1e9 : -1;

        for(int i = 0; i < elevators.size(); i++){
            int elevatorFloor = elevators[i].getFloor();
            Direction elevatorDir = elevators[i].getDirection();
            int distanceToReach = getDistance(dir, floor, elevatorDir, elevatorFloor);
            
            if (dispatchStrategy == DispatchStrategy::BEST) {
                if(distanceToReach < targetMetric){
                    targetMetric = distanceToReach;
                    bestElevatorIdx = i;
                }
            } else { // WORST strategy
                if(distanceToReach > targetMetric){
                    targetMetric = distanceToReach;
                    bestElevatorIdx = i;
                }
            }
        }
        
        elevators[bestElevatorIdx].addFloor(floor);
        cout << "Elevator call success: elevator " << elevators[bestElevatorIdx].getId() << " is assigned!\n";
    }
    
    void pressFloor(int elevatorId, int floor){
        elevators[elevatorId-1].addFloor(floor);
        cout << "Floor " << floor << " pressed for elevator " << elevatorId << endl;
    }
    
    void simulateTick(){
        for(auto &elevator : elevators){
            elevator.tick();
        }
    }
};

int main() {
    cout << "========================================================\n";
    cout << "       COMPREHENSIVE ELEVATOR LLD SIMULATION SUITE      \n";
    cout << "========================================================\n\n";

    // ------------------------------------------------------------------------
    // TEST 1: THE STANDARD NORMAL ELEVATOR SYSTEM
    // ------------------------------------------------------------------------
    cout << "[TEST SUITE 1] Standard Best-Effort Dispatch & Normal Movement\n";
    cout << "--------------------------------------------------------\n";
    
    // Instantiate controller using BEST dispatch and NORMAL movement
    ElevatorController standardController(3, DispatchStrategy::BEST, MovementStrategy::NORMAL);

    cout << "\n[t=1] Initial Hallway Calls:\n";
    standardController.callElevator(3, Direction::UP);   // Passenger on Floor 3 wants to go UP
    standardController.callElevator(7, Direction::DOWN); // Passenger on Floor 7 wants to go DOWN

    // Run simulation ticks
    for (int t = 1; t <= 12; t++) {
        cout << "\n--- [Tick: " << t << "] ---\n";
        
        // Inject dynamic events mid-simulation
        if (t == 3) {
            cout << "[Event] Passenger enters Elevator 1 and presses Floor 9.\n";
            standardController.pressFloor(1, 9);
        }
        if (t == 6) {
            cout << "[Event] New hallway call at Floor 1 wanting to go UP.\n";
            standardController.callElevator(1, Direction::UP);
        }
        if (t == 9) {
            cout << "[Event] Passenger enters Elevator 2 and presses Floor 0.\n";
            standardController.pressFloor(2, 0);
        }

        standardController.simulateTick();
    }


    // ------------------------------------------------------------------------
    // TEST 2: THE CHAOTIC & WORST-DISPATCH TROLL SYSTEM
    // ------------------------------------------------------------------------
    cout << "\n\n========================================================\n";
    cout << "[TEST SUITE 2] Chaotic Movement & Worst-Dispatcher Troll Simulation\n";
    cout << "========================================================\n";

    // Instantiate controller using WORST dispatch and CHAOTIC movement
    ElevatorController trollController(3, DispatchStrategy::WORST, MovementStrategy::CHAOTIC);

    cout << "\n[t=1] Initial Troll Call:\n";
    trollController.callElevator(4, Direction::UP); // Should deliberately pick the farthest elevator

    for (int t = 1; t <= 10; t++) {
        cout << "\n--- [Tick: " << t << "] ---\n";
        
        if (t == 2) {
            cout << "[Event] Another troll call at Floor 0 wanting to go UP.\n";
            trollController.callElevator(0, Direction::UP);
        }
        if (t == 5) {
            cout << "[Event] Inside press: Someone trapped in Elevator 1 presses Floor 0.\n";
            trollController.pressFloor(1, 0);
        }

        trollController.simulateTick();
    }


    // ------------------------------------------------------------------------
    // TEST 3: EDGE CASES (Invalid floors & empty queues)
    // ------------------------------------------------------------------------
    cout << "\n\n========================================================\n";
    cout << "[TEST SUITE 3] Edge Cases and Robustness Validation\n";
    cout << "========================================================\n";

    ElevatorController edgeController(1, DispatchStrategy::BEST, MovementStrategy::NORMAL);

    cout << "\n[Test] Calling invalid negative floor (-5):\n";
    edgeController.callElevator(-5, Direction::UP);

    cout << "\n[Test] Calling invalid floor above max building limit (Floor 15):\n";
    edgeController.callElevator(15, Direction::DOWN);

    cout << "\n[Test] Running ticks on idle/empty elevator pool:\n";
    for (int t = 1; t <= 3; t++) {
        cout << "Tick " << t << " -> ";
        edgeController.simulateTick();
    }

    cout << "\n========================================================\n";
    cout << "             SIMULATION SUCCESSFULLY COMPLETED          \n";
    cout << "========================================================\n";

    return 0;
}

`;


function ElevatorDesign({ theme, onBackClick }) {
    const [copied, setCopied] = useState(false);

    const handleCopyCode = async () => {
        try {
            await navigator.clipboard.writeText(elevatorDesignCode);
            setCopied(true);
            window.setTimeout(() => setCopied(false), 1800);
        } catch (error) {
            console.error('Copy failed:', error);
            setCopied(false);
        }
    };

    return (
        <div className={`app ${theme}`}>
            <main className="system-design-page">
                <section className="system-designs-header-section">
                    <div className="system-designs-header">
                        <div className="system-designs-header-copy">
                            <h1>Elevator Design</h1>
                            <p className="system-designs-subtitle">
                                As I said before, the plan is that I'll do it the somewhat-correct way first, then the stupid way. Will try to make it as completely stupid as I can.
                            </p>
                        </div>
                        <button className="back-btn" onClick={onBackClick}>
                            Back to Designs
                        </button>
                    </div>
                </section>

                <section className="system-designs-content">
                    <div className="system-design-article">
                        <div className="design-section">
                            <h2>Functional Requirements</h2>
                            <ul>
                                <li>Have a group of elevators in the building.</li>
                                <li>Elevators move up/down floors or remain stationary.</li>
                                <li>Up/down buttons can be pressed from outside the elevator on any floor.</li>
                                <li>Inside the elevator, floor selection is made at any time.</li>
                                <li>The logic should always choose the fastest/best elevator.</li>
                            </ul>
                        </div>

                        <div className="design-section">
                            <h2>Out of Scope</h2>
                            <ul>
                                <li>Elevator weight and person-count limits.</li>
                                <li>Emergency stop functionality and fire emergency mode.</li>
                                <li>VIP floors.</li>
                                <li>Service elevators reserved for specific employee floors.</li>
                            </ul>
                        </div>

                        <div className="design-section">
                            <h2>Design</h2>
                            <ul>
                                <li>3 elevators, 10 floors from 0 to 9.</li>
                                <li>Request format: elevator call with direction and floor.</li>
                                <li>For outside calls, direction is known: up or down.</li>
                                <li>For inside calls, the chosen destination floor is known.</li>
                                <li>Simulation runs in ticks up to 40.</li>
                                <li>Each request is routed to the fastest-arriving elevator available.</li>
                                <li>Elevators continue traveling in one direction until the min or max floor is reached, then become idle or flip direction.</li>
                            </ul>
                        </div>

                        <div className="design-section">
                            <h2>Main Entities</h2>
                            <ul>
                                <li>Enum Direction: UP, DOWN, IDLE</li>
                                <li>Class Elevator</li>
                                <li>Class ElevatorController</li>
                                <li>Integer floor in range 0 to 9</li>
                            </ul>
                        </div>

                        <div className="design-section">
                            <div className="design-code-header">
                                <h2>C++ Sample</h2>
                                <button type="button" className="copy-code-btn" onClick={handleCopyCode}>
                                    {copied ? 'Copied!' : 'Copy code'}
                                </button>
                            </div>
                            <pre className="design-code-block"><code>{elevatorDesignCode}</code></pre>
                        </div>
                    </div>

                    <div className="system-designs-footer-note">
                        Try it out, have fun!!
                    </div>

                    <button className="back-btn" onClick={onBackClick}>
                        Back to Designs
                    </button>
                </section>
            </main>

            <footer className="footer">
                <p>© 2026 StupidDesigns.com. All rights reserved. Not that anyone actually wants them.</p>
            </footer>
        </div>
    );
}

export default ElevatorDesign;
