# Student Manager CGI

A simple student management system written in C++ with JSON support, designed to run in a CGI environment.

## Features
- Add or remove students
- Add or remove courses for each student
- Save and load data in JSON format
- Track deleted students and courses
- UTF-8 safe URL handling

## Structure
- `students.json`: stores main student data
- `Delete-student.json`: keeps track of deleted students/courses
- C++ files: manage doubly linked lists and operations on students and courses

## How to Run
1. Compile the program:
   ```bash
   g++ -o student.cgi student.cpp
