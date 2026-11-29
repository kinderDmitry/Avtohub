package com.autohub.app;
public final class TripMath {
 private TripMath(){}
 public static double distance(double startMileage,double endMileage){
  if(!valid(startMileage)||!valid(endMileage)||endMileage<startMileage)throw new IllegalArgumentException("invalid mileage range");
  return endMileage-startMileage;
 }
 public static double estimatedCost(double distanceKm,double costPerKm){
  if(!valid(distanceKm)||!valid(costPerKm))throw new IllegalArgumentException("negative or non-finite value");
  return distanceKm*costPerKm;
 }
 private static boolean valid(double v){return !Double.isNaN(v)&&!Double.isInfinite(v)&&v>=0;}
}
