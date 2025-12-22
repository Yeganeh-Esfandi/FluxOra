#include <iostream>
#include <fstream>
#include <string>
#include <map>
#include <sstream>
#include <cstdlib>
#include <nlohmann/json.hpp>

using json = nlohmann::ordered_json;
using namespace std;

#define JSON_PATH "/usr/lib/cgi-bin/students.json"
#define DELETED_JSON_PATH "/usr/lib/cgi-bin/Delete-student.json"

string urlDecode(const string &src)
{
    string ret;
    ret.reserve(src.size());
    for (size_t i = 0; i < src.size();)
    {
        if (src[i] == '%' && i + 2 < src.size())
        {
            unsigned int h;
            string hex = src.substr(i + 1, 2);
            sscanf(hex.c_str(), "%x", &h);
            ret.push_back(static_cast<char>(h));
            i += 3;
        }
        else if (src[i] == '+')
        {
            ret.push_back(' ');
            i++;
        }
        else
        {
            ret.push_back(src[i]);
            i++;
        }
    }
    return ret;
}

struct Course
{
    string name;
    Course *next;
    Course *prev;
    Course(string n) : name(n), next(nullptr), prev(nullptr) {}
};

struct Student
{
    int id;
    string name;
    Course *courseHead;
    Student *next;
    Student *prev;

    Student(int i, string n) : id(i), name(n), courseHead(nullptr), next(nullptr), prev(nullptr) {}
};

Student *head = nullptr;

Student *findStudent(int id)
{
    Student *temp = head;
    while (temp)
    {
        if (temp->id == id)
            return temp;
        temp = temp->next;
    }
    return nullptr;
}

json toJson(Student *s)
{
    json j;
    j["id"] = s->id;
    j["name"] = s->name;
    j["courses"] = json::array();
    Course *c = s->courseHead;
    while (c)
    {
        j["courses"].push_back(c->name);
        c = c->next;
    }
    return j;
}
json findStudentById(int id)
{
    Student *s = findStudent(id);
    if (!s)
        return json::object({{"error", "not found"}});
    return toJson(s);
}
json findStudentsByCourse(const string &courseName)
{
    json result = json::array();
    Student *s = head;

    while (s)
    {
        Course *c = s->courseHead;
        while (c)
        {
            if (c->name == courseName)
            {
                result.push_back(toJson(s));
                break;
            }
            c = c->next;
        }
        s = s->next;
    }
    return result;
}

void addStudent(int id, const string &name)
{
    if (findStudent(id))
        return;

    Student *s = new Student(id, name);
    if (!head)
    {
        head = s;
        return;
    }
    Student *t = head;
    while (t->next)
        t = t->next;
    t->next = s;
    s->prev = t;
}

void addCourse(int studentId, const string &name)
{
    Student *s = findStudent(studentId);
    if (!s)
        return;

    Course *cTemp = s->courseHead;
    while (cTemp)
    {
        if (cTemp->name == name)
            return;
        cTemp = cTemp->next;
    }

    Course *c = new Course(name);
    if (!s->courseHead)
    {
        s->courseHead = c;
        return;
    }
    Course *t = s->courseHead;
    while (t->next)
        t = t->next;
    t->next = c;
    c->prev = t;
}

void saveDeleted(Student *s, Course *c = nullptr)
{
    json jArray = json::array();
    std::ifstream f(DELETED_JSON_PATH);
    if (f)
    {
        try
        {
            f >> jArray;
        }
        catch (...)
        {
        }
        f.close();
    }

    json j;
    j["id"] = s->id;
    j["name"] = s->name;
    j["courses"] = json::array();

    if (c)
    {
        json jc;
        jc["name"] = c->name;
        j["courses"].push_back(jc);
    }
    else
    {
        Course *cur = s->courseHead;
        while (cur)
        {
            json jc;
            jc["name"] = cur->name;
            j["courses"].push_back(jc);
            cur = cur->next;
        }
    }

    jArray.push_back(j);

    std::ofstream out(DELETED_JSON_PATH);
    out << jArray.dump(4);
    out.close();
}

void removeStudent(int id)
{
    Student *s = findStudent(id);
    if (!s)
        return;

    saveDeleted(s);
    if (s->prev)
        s->prev->next = s->next;
    if (s->next)
        s->next->prev = s->prev;
    if (s == head)
        head = s->next;

    Course *c = s->courseHead;
    while (c)
    {
        Course *n = c->next;
        delete c;
        c = n;
    }
    delete s;
}

void removeCourse(int studentId, const string &name)
{
    Student *s = findStudent(studentId);
    if (!s)
        return;

    Course *c = s->courseHead;
    while (c && c->name != name)
        c = c->next;

    if (!c)
        return;

    saveDeleted(s, c);

    if (c->prev)
        c->prev->next = c->next;
    if (c->next)
        c->next->prev = c->prev;
    if (c == s->courseHead)
        s->courseHead = c->next;

    delete c;
}

void loadJSON()
{
    ifstream f(JSON_PATH);
    if (!f)
        return;

    json j;
    try
    {
        f >> j;
    }
    catch (...)
    {
        f.close();
        return;
    }
    f.close();

    for (auto &item : j)
    {
        addStudent(item["id"].get<int>(), item["name"].get<string>());
        Student *s = findStudent(item["id"].get<int>());
        for (auto &courseName : item["courses"])
        {
            addCourse(s->id, courseName.get<string>());
        }
    }
}

void saveJSON()
{
    json jArray = json::array();
    Student *s = head;
    while (s)
    {
        jArray.push_back(toJson(s));
        s = s->next;
    }

    ofstream f(JSON_PATH);
    f << jArray.dump(4);
    f.close();
}

map<string, string> parseQuery(const string &q)
{
    map<string, string> m;
    stringstream ss(q);
    string p;
    while (getline(ss, p, '&'))
    {
        size_t eq = p.find('=');
        if (eq != string::npos)
        {
            m[p.substr(0, eq)] = urlDecode(p.substr(eq + 1));
        }
    }
    return m;
}

int main()
{
    cout << "Content-Type: application/json\n\n";

    loadJSON();

    string q = getenv("QUERY_STRING") ? getenv("QUERY_STRING") : "";
    auto params = parseQuery(q);

    string action = params["action"];
    if (action == "findStudentById")
    {
        cout << findStudentById(stoi(params["id"])).dump();
        return 0;
    }

    else if (action == "findStudentsByCourse")
    {
        cout << findStudentsByCourse(params["course"]).dump();
        return 0;
    }

    else if (action == "addStudent")
    {
        addStudent(stoi(params["id"]), params["name"]);
    }
    else if (action == "removeStudent")
    {
        removeStudent(stoi(params["id"]));
    }
    else if (action == "addCourse")
    {
        addCourse(stoi(params["id"]), params["course"]);
    }
    else if (action == "removeCourse")
    {
        removeCourse(stoi(params["id"]), params["course"]);
    }
    else if (action == "showDeleted")
    {
        ifstream f(DELETED_JSON_PATH);
        json j;
        if (f)
        {
            try
            {
                f >> j;
            }
            catch (...)
            {
                j = json::array();
            }
        }
        else
        {
            j = json::array();
        }
        cout << j.dump();
        return 0;
    }

    saveJSON();

    ifstream out(JSON_PATH);
    if (out)
    {
        stringstream buffer;
        buffer << out.rdbuf();
        cout << buffer.str();
    }
    out.close();

    return 0;
}
