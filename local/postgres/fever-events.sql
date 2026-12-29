-- Runs once, when the volume is new.
CREATE ROLE fever LOGIN PASSWORD 'fever';
CREATE DATABASE fever_events OWNER fever;
