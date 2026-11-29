package com.autohub.app;
import org.junit.Test;import static org.junit.Assert.*;
public class TripMathTest {
 @Test public void calculatesTripDistance(){assertEquals(125.0,TripMath.distance(10000,10125),0.0001);}
 @Test public void zeroDistanceIsAllowed(){assertEquals(0.0,TripMath.distance(100,100),0.0001);}
 @Test(expected=IllegalArgumentException.class) public void rejectsOdometerRollback(){TripMath.distance(10100,10000);}
 @Test(expected=IllegalArgumentException.class) public void rejectsNegativeStart(){TripMath.distance(-1,100);}
 @Test public void estimatesTripCostFromRecordedCostPerKm(){assertEquals(2500.0,TripMath.estimatedCost(100,25),0.0001);}
 @Test(expected=IllegalArgumentException.class) public void rejectsNegativeCost(){TripMath.estimatedCost(100,-1);}
}
