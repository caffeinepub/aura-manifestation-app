import Map "mo:core/Map";
import Nat "mo:core/Nat";
import Int "mo:core/Int";
import Text "mo:core/Text";
import Iter "mo:core/Iter";
import Order "mo:core/Order";
import Runtime "mo:core/Runtime";
import Array "mo:core/Array";
import Principal "mo:core/Principal";
import Time "mo:core/Time";
import Nat32 "mo:core/Nat32";
import MixinAuthorization "mo:caffeineai-authorization/MixinAuthorization";
import AccessControl "mo:caffeineai-authorization/access-control";
import MixinObjectStorage "mo:caffeineai-object-storage/Mixin";
import Storage "mo:caffeineai-object-storage/Storage";
import Outcall "mo:caffeineai-http-outcalls/outcall";



actor {
  module Category {
    public type Type = { #health; #wealth; #relationships; #career; #other };
    public func toNat(category : Type) : Nat {
      switch (category) {
        case (#health) { 0 };
        case (#wealth) { 1 };
        case (#relationships) { 2 };
        case (#career) { 3 };
        case (#other) { 4 };
      };
    };

    public func compare(c1 : Type, c2 : Type) : Order.Order {
      Nat.compare(toNat(c1), toNat(c2));
    };
  };

  module MethodType {
    public type Type = {
      #free;
      #method369;
      #method55x5;
    };
    public func toNat(methodType : Type) : Nat {
      switch (methodType) {
        case (#free) { 0 };
        case (#method369) { 1 };
        case (#method55x5) { 2 };
      };
    };
    public func compare(m1 : Type, m2 : Type) : Order.Order {
      Nat.compare(toNat(m1), toNat(m2));
    };
  };

  module SessionType {
    public type Type = { #morning; #afternoon; #night };

    public func toNat(sessionType : Type) : Nat {
      switch (sessionType) {
        case (#morning) { 0 };
        case (#afternoon) { 1 };
        case (#night) { 2 };
      };
    };

    public func compare(s1 : Type, s2 : Type) : Order.Order {
      Nat.compare(toNat(s1), toNat(s2));
    };
  };

  module ScriptType {
    public type Type = { #futureSelfLetter; #idealDay };

    public func toNat(scriptType : Type) : Nat {
      switch (scriptType) {
        case (#futureSelfLetter) { 0 };
        case (#idealDay) { 1 };
      };
    };

    public func compare(s1 : Type, s2 : Type) : Order.Order {
      Nat.compare(toNat(s1), toNat(s2));
    };
  };

  module GuidedSessionType {
    public type Type = {
      #breathing;
      #visualization;
      #method369;
      #method55x5;
    };

    public func toNat(sessionType : Type) : Nat {
      switch (sessionType) {
        case (#breathing) { 0 };
        case (#visualization) { 1 };
        case (#method369) { 2 };
        case (#method55x5) { 3 };
      };
    };

    public func compare(g1 : Type, g2 : Type) : Order.Order {
      Nat.compare(toNat(g1), toNat(g2));
    };
  };

  module UserProfile {
    public type Type = {
      displayName : Text;
      creationDate : Int;
      timezone : Text;
    };

    public func compareLeftByDisplayName(p1 : Type, p2 : Type) : Order.Order {
      Text.compare(p1.displayName, p2.displayName);
    };
  };

  // GoalType variant for categorising goals
  public type GoalType = { #shortTerm; #daily; #longTerm };

  module GoalTypeModule {
    public func toNat(gt : GoalType) : Nat {
      switch (gt) {
        case (#shortTerm) { 0 };
        case (#daily) { 1 };
        case (#longTerm) { 2 };
      };
    };

    public func compare(a : GoalType, b : GoalType) : Order.Order {
      Nat.compare(toNat(a), toNat(b));
    };
  };

  module Goal {
    public type Type = {
      id : Nat;
      text : Text;
      position : Nat;
      goalType : GoalType;
    };

    public func compare(g1 : Type, g2 : Type) : Order.Order {
      Nat.compare(g1.position, g2.position);
    };
  };

  module LifeGoal {
    public type Type = {
      id : Nat;
      title : Text;
      myPlan : Text;
      aiSteps : Text;
      evidenceText : Text;
      evidenceImageKey : Text;
      createdAt : Int;
    };

    public func compareByDate(g1 : Type, g2 : Type) : Order.Order {
      Int.compare(g1.createdAt, g2.createdAt);
    };
  };

  module Affirmation {
    public type Type = {
      id : Nat;
      text : Text;
      category : Category.Type;
      isFavorite : Bool;
    };

    public func compareByCategory(a1 : Type, a2 : Type) : Order.Order {
      switch (Category.compare(a1.category, a2.category)) {
        case (#equal) { Text.compare(a1.text, a2.text) };
        case (order) { order };
      };
    };
  };

  module JournalEntry {
    public type Type = {
      id : Nat;
      affirmationText : Text;
      methodType : MethodType.Type;
      sessionType : SessionType.Type;
      repetitions : Nat;
      completedRepetitions : Nat;
      date : Int;
    };
  };

  module Streak {
    public type Type = {
      currentStreak : Nat;
      longestStreak : Nat;
      lastActivityDate : Int;
      totalDaysActive : Nat;
    };
  };

  module VisionBoardItem {
    public type Type = {
      id : Nat;
      title : Text;
      imageKey : Text;
      position : Nat;
    };

    public func compare(item1 : Type, item2 : Type) : Order.Order {
      Nat.compare(item1.position, item2.position);
    };
  };

  module Script {
    public type Type = {
      id : Nat;
      title : Text;
      content : Text;
      scriptType : ScriptType.Type;
      creationDate : Int;
    };
  };

  module GratitudeEntry {
    public type Type = {
      id : Nat;
      gratitudeItems : [Text];
      reflection : Text;
      date : Int;
    };
  };

  module MentalDietTally {
    public type Type = {
      date : Int;
      abundanceCount : Nat;
      lackCount : Nat;
    };
  };

  module IAmReset {
    public type Type = {
      id : Nat;
      oldFeeling : Text;
      newIdentity : Text;
      timestamp : Int;
    };
  };

  module ScriptDoctorEntry {
    public type Type = {
      id : Nat;
      badScene : Text;
      goodScene : Text;
      revisedScript : Text;
      date : Int;
    };
  };

  module GuidedSession {
    public type Type = {
      id : Nat;
      sessionType : GuidedSessionType.Type;
      duration : Nat;
      date : Int;
    };
  };

  // Extended MilestoneBadge with new badges for affirmations and goals
  public type MilestoneBadge = {
    #days7;
    #days30;
    #days100;
    #days365;
    #firstGoal;
    #affirmationStarter;
    #affirmationPro;
    #goalAchiever;
  };

  module MilestoneBadge {
    public func toNat(badge : MilestoneBadge) : Nat {
      switch (badge) {
        case (#days7) { 0 };
        case (#days30) { 1 };
        case (#days100) { 2 };
        case (#days365) { 3 };
        case (#firstGoal) { 4 };
        case (#affirmationStarter) { 5 };
        case (#affirmationPro) { 6 };
        case (#goalAchiever) { 7 };
      };
    };

    public func toText(badge : MilestoneBadge) : Text {
      switch (badge) {
        case (#days7) { "7 Days" };
        case (#days30) { "30 Days" };
        case (#days100) { "100 Days" };
        case (#days365) { "365 Days" };
        case (#firstGoal) { "First Goal" };
        case (#affirmationStarter) { "Affirmation Starter" };
        case (#affirmationPro) { "Affirmation Pro" };
        case (#goalAchiever) { "Goal Achiever" };
      };
    };

    public func compare(b1 : MilestoneBadge, b2 : MilestoneBadge) : Order.Order {
      Nat.compare(toNat(b1), toNat(b2));
    };
  };

  // GrowthStats returned by getGrowthStats
  public type GrowthStats = {
    totalAffirmations : Nat;
    totalGoals : Nat;
    totalSessions : Nat;
  };

  // Persistent Storage
  let nextId = Map.empty<Text, Nat>();
  func getNextId(collectionName : Text) : Nat {
    switch (nextId.get(collectionName)) {
      case (null) {
        nextId.add(collectionName, 2);
        1;
      };
      case (?id) {
        nextId.add(collectionName, id + 1);
        id;
      };
    };
  };

  let userGoals = Map.empty<Principal, [Goal.Type]>();
  let userLifeGoals = Map.empty<Principal, Map.Map<Nat, LifeGoal.Type>>();
  let userAffirmations = Map.empty<Principal, Map.Map<Nat, Affirmation.Type>>();
  let userVisionBoard = Map.empty<Principal, [VisionBoardItem.Type]>();
  let userGratitudeLog = Map.empty<Principal, Map.Map<Nat, GratitudeEntry.Type>>();
  let userMentalDietTallies = Map.empty<Principal, Map.Map<Int, MentalDietTally.Type>>();
  let userIAmResets = Map.empty<Principal, [IAmReset.Type]>();
  let userScriptDoctorEntries = Map.empty<Principal, Map.Map<Nat, ScriptDoctorEntry.Type>>();

  // Per-user 369 session completion counter
  let user369SessionCounts = Map.empty<Principal, Nat>();

  include MixinObjectStorage();
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  // HTTP transform (required for outcalls)
  public query func transform(input : Outcall.TransformationInput) : async Outcall.TransformationOutput {
    Outcall.transform(input);
  };

  // User Profile
  let userProfiles = Map.empty<Principal, UserProfile.Type>();
  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile.Type {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can view profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile.Type {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile.Type) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  // Goals — updated to accept goalType; existing goals default to #longTerm at read time
  public shared ({ caller }) func addGoal(text : Text, goalType : GoalType) : async Nat {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can add goals");
    };
    let newId = getNextId("goal");
    let newGoal : Goal.Type = {
      id = newId;
      text;
      position = newId;
      goalType;
    };
    let goals = switch (userGoals.get(caller)) {
      case (null) { [newGoal] };
      case (?existing) { existing.concat([newGoal]) };
    };
    userGoals.add(caller, goals);
    newId;
  };

  public shared ({ caller }) func updateGoal(id : Nat, newText : Text) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can update goals");
    };
    let goals = switch (userGoals.get(caller)) {
      case (null) { Runtime.trap("Goal not found") };
      case (?existingGoals) {
        existingGoals.map(func(goal) { if (goal.id == id) { { goal with text = newText } } else { goal } });
      };
    };
    userGoals.add(caller, goals);
  };

  public shared ({ caller }) func updateGoalType(id : Nat, goalType : GoalType) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can update goals");
    };
    let goals = switch (userGoals.get(caller)) {
      case (null) { Runtime.trap("Goal not found") };
      case (?existingGoals) {
        existingGoals.map(func(goal) { if (goal.id == id) { { goal with goalType } } else { goal } });
      };
    };
    userGoals.add(caller, goals);
  };

  public query ({ caller }) func getGoals() : async [Goal.Type] {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can view goals");
    };
    switch (userGoals.get(caller)) {
      case (null) { [] };
      case (?goals) { goals };
    };
  };

  public query ({ caller }) func getGoalsByType(goalType : GoalType) : async [Goal.Type] {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can view goals");
    };
    switch (userGoals.get(caller)) {
      case (null) { [] };
      case (?goals) {
        goals.filter(func(g) { g.goalType == goalType });
      };
    };
  };

  // AI tips for a goal based on its type — uses HTTP outcall
  public shared ({ caller }) func getAiTipsForGoal(goalText : Text, goalType : GoalType) : async Text {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can get AI tips");
    };
    let typeLabel = switch (goalType) {
      case (#shortTerm) { "short-term" };
      case (#daily) { "daily" };
      case (#longTerm) { "long-term" };
    };
    let url = "https://api.adviceslip.com/advice";
    let responseText = try {
      await Outcall.httpGetRequest(url, [], transform);
    } catch (_) {
      "Keep going — every step counts.";
    };
    let tips = switch (goalType) {
      case (#shortTerm) {
        "Quick-win tips for your " # typeLabel # " goal: \"" # goalText # "\"\n\n" #
        "1. Break it into ONE action you can do today.\n" #
        "2. Set a clear deadline — urgency drives results.\n" #
        "3. Remove the single biggest obstacle right now.\n" #
        "4. Tell someone about this goal for accountability.\n" #
        "5. Celebrate completion — reward builds momentum.\n" #
        "\nInspiration: " # responseText;
      };
      case (#daily) {
        "Daily habit tips for your goal: \"" # goalText # "\"\n\n" #
        "1. Anchor it to an existing habit (habit stacking).\n" #
        "2. Set a consistent time — same slot every day.\n" #
        "3. Track your streak visually to build commitment.\n" #
        "4. Keep the bar low enough to never skip.\n" #
        "5. Review your why every morning for motivation.\n" #
        "\nInspiration: " # responseText;
      };
      case (#longTerm) {
        "Milestone planning tips for your long-term goal: \"" # goalText # "\"\n\n" #
        "1. Write the end result in vivid detail — make it real.\n" #
        "2. Map 3–5 major milestones between now and the goal.\n" #
        "3. Identify the one skill that will accelerate progress most.\n" #
        "4. Schedule a monthly review to adjust your plan.\n" #
        "5. Visualise the achieved goal for 5 minutes daily.\n" #
        "\nInspiration: " # responseText;
      };
    };
    tips;
  };

  // Life Goals
  public shared ({ caller }) func addLifeGoal(title : Text, myPlan : Text) : async Nat {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can add life goals");
    };
    let newId = getNextId("lifeGoal");
    let newGoal : LifeGoal.Type = {
      id = newId;
      title;
      myPlan;
      aiSteps = "";
      evidenceText = "";
      evidenceImageKey = "";
      createdAt = Time.now();
    };
    let goals = switch (userLifeGoals.get(caller)) {
      case (null) {
        let newMap = Map.empty<Nat, LifeGoal.Type>();
        newMap.add(newId, newGoal);
        newMap;
      };
      case (?existingMap) {
        existingMap.add(newId, newGoal);
        existingMap;
      };
    };
    userLifeGoals.add(caller, goals);
    newId;
  };

  public query ({ caller }) func getLifeGoals() : async [LifeGoal.Type] {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can view life goals");
    };
    switch (userLifeGoals.get(caller)) {
      case (null) { [] };
      case (?goals) {
        goals.values().toArray().sort(LifeGoal.compareByDate);
      };
    };
  };

  public shared ({ caller }) func updateLifeGoalPlan(id : Nat, myPlan : Text) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can update life goals");
    };
    let goals = switch (userLifeGoals.get(caller)) {
      case (null) { Runtime.trap("Life goal not found") };
      case (?existingMap) {
        switch (existingMap.get(id)) {
          case (null) { Runtime.trap("Life goal not found") };
          case (?goal) {
            existingMap.add(id, { goal with myPlan });
            existingMap;
          };
        };
      };
    };
    userLifeGoals.add(caller, goals);
  };

  public shared ({ caller }) func updateLifeGoalEvidence(id : Nat, evidenceText : Text, evidenceImageKey : Text) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can update life goal evidence");
    };
    let goals = switch (userLifeGoals.get(caller)) {
      case (null) { Runtime.trap("Life goal not found") };
      case (?existingMap) {
        switch (existingMap.get(id)) {
          case (null) { Runtime.trap("Life goal not found") };
          case (?goal) {
            existingMap.add(id, { goal with evidenceText; evidenceImageKey });
            existingMap;
          };
        };
      };
    };
    userLifeGoals.add(caller, goals);
  };

  public shared ({ caller }) func deleteLifeGoal(id : Nat) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can delete life goals");
    };
    switch (userLifeGoals.get(caller)) {
      case (null) { Runtime.trap("Life goal not found") };
      case (?existingMap) {
        let newMap = Map.empty<Nat, LifeGoal.Type>();
        for ((k, v) in existingMap.entries()) {
          if (k != id) { newMap.add(k, v) };
        };
        userLifeGoals.add(caller, newMap);
      };
    };
  };

  public shared ({ caller }) func fetchAndSaveAiPlan(goalId : Nat, goalTitle : Text) : async Text {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can fetch AI plans");
    };
    let url = "https://api.adviceslip.com/advice";
    let responseText = try {
      await Outcall.httpGetRequest(url, [], transform);
    } catch (_) {
      "Stay consistent and trust the process.";
    };
    let aiSteps = "Step-by-step plan to achieve: " # goalTitle # "\n\n" #
      "1. Define your goal clearly and write it in present tense every morning.\n" #
      "2. Break the goal into 3 monthly milestones - what does progress look like?\n" #
      "3. Identify 1-3 daily actions you can take consistently toward this goal.\n" #
      "4. Remove or reduce the top obstacle or distraction holding you back.\n" #
      "5. Find accountability - a partner, journal, or tracker to measure progress.\n" #
      "6. Visualize achieving this goal for 5 minutes every morning.\n" #
      "7. Celebrate small wins along the way to build momentum.\n" #
      "\nBonus insight: " # responseText;
    switch (userLifeGoals.get(caller)) {
      case (null) { };
      case (?existingMap) {
        switch (existingMap.get(goalId)) {
          case (null) { };
          case (?goal) {
            existingMap.add(goalId, { goal with aiSteps });
            userLifeGoals.add(caller, existingMap);
          };
        };
      };
    };
    aiSteps;
  };

  // Affirmations
  public shared ({ caller }) func addAffirmation(text : Text, category : Category.Type) : async Nat {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can add affirmations");
    };
    let newId = getNextId("affirmation");
    let newAffirmation = {
      id = newId;
      text;
      category;
      isFavorite = false;
    };
    let affirmations = switch (userAffirmations.get(caller)) {
      case (null) {
        let newMap = Map.empty<Nat, Affirmation.Type>();
        newMap.add(newId, newAffirmation);
        newMap;
      };
      case (?existingMap) {
        existingMap.add(newId, newAffirmation);
        existingMap;
      };
    };
    userAffirmations.add(caller, affirmations);
    newId;
  };

  public shared ({ caller }) func toggleFavoriteAffirmation(id : Nat) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can toggle favorite affirmations");
    };
    let affirmations = switch (userAffirmations.get(caller)) {
      case (null) { Runtime.trap("No affirmations for this user") };
      case (?map) {
        if (not map.containsKey(id)) { Runtime.trap("Affirmation not found") };
        let updatedAffirmations = map.map<Nat, Affirmation.Type, Affirmation.Type>(
          func(_key, affirmation) {
            if (affirmation.id == id) {
              { affirmation with isFavorite = not affirmation.isFavorite };
            } else { affirmation };
          }
        );
        updatedAffirmations;
      };
    };
    userAffirmations.add(caller, affirmations);
  };

  public query ({ caller }) func getAffirmations() : async [Affirmation.Type] {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can view affirmations");
    };
    switch (userAffirmations.get(caller)) {
      case (null) { [] };
      case (?affirmations) {
        affirmations.values().toArray().sort(Affirmation.compareByCategory);
      };
    };
  };

  // Vision Board
  public shared ({ caller }) func addVisionBoardItem(title : Text, imageKey : Text) : async Nat {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can add vision board items");
    };
    let newId = getNextId("visionBoardItem");
    let newItem = {
      id = newId;
      title;
      imageKey;
      position = newId;
    };
    let items = switch (userVisionBoard.get(caller)) {
      case (null) { [newItem] };
      case (?existing) { existing.concat([newItem]) };
    };
    userVisionBoard.add(caller, items);
    newId;
  };

  public shared ({ caller }) func reorderVisionBoardItem(id : Nat, newPosition : Nat) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can reorder vision board items");
    };
    let items = switch (userVisionBoard.get(caller)) {
      case (null) { Runtime.trap("Vision board item not found") };
      case (?existingItems) {
        let updatedItems = existingItems.map(func(item) { if (item.id == id) { { item with position = newPosition } } else { item } });
        updatedItems.sort();
      };
    };
    userVisionBoard.add(caller, items);
  };

  // Gratitude Log
  public shared ({ caller }) func addGratitudeEntry(items : [Text], reflection : Text) : async Nat {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can add gratitude entries");
    };
    if (items.size() != 3) { Runtime.trap("Must provide 3 gratitude items") };
    let newId = getNextId("gratitudeEntry");
    let newEntry = {
      id = newId;
      gratitudeItems = items;
      reflection;
      date = Time.now();
    };
    let entries = switch (userGratitudeLog.get(caller)) {
      case (null) {
        let newMap = Map.empty<Nat, GratitudeEntry.Type>();
        newMap.add(newId, newEntry);
        newMap;
      };
      case (?existingMap) {
        existingMap.add(newId, newEntry);
        existingMap;
      };
    };
    userGratitudeLog.add(caller, entries);
    newId;
  };

  public query ({ caller }) func getGratitudeEntries() : async [GratitudeEntry.Type] {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can view gratitude entries");
    };
    switch (userGratitudeLog.get(caller)) {
      case (null) { [] };
      case (?entries) { entries.values().toArray() };
    };
  };

  // Mental Diet Tally
  public shared ({ caller }) func updateMentalDietTally(date : Int, abundance : Bool, increment : Bool) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can update mental diet tally");
    };
    let tallies = switch (userMentalDietTallies.get(caller)) {
      case (null) {
        let newMap = Map.empty<Int, MentalDietTally.Type>();
        userMentalDietTallies.add(caller, newMap);
        newMap;
      };
      case (?existing) { existing };
    };

    let _tally = switch (tallies.get(date)) {
      case (null) {
        let newTally = {
          date = date;
          abundanceCount = if (abundance and increment) { 1 } else { 0 };
          lackCount = if (not abundance and increment) { 1 } else { 0 };
        };
        tallies.add(date, newTally);
        newTally;
      };
      case (?currentTally) {
        let updatedTally = if (abundance) {
          let newCount = if (increment) { currentTally.abundanceCount + 1 } else if (currentTally.abundanceCount > 0) { Nat.sub(currentTally.abundanceCount, 1) } else { 0 };
          { currentTally with abundanceCount = newCount };
        } else {
          let newCount = if (increment) { currentTally.lackCount + 1 } else if (currentTally.lackCount > 0) { Nat.sub(currentTally.lackCount, 1) } else { 0 };
          { currentTally with lackCount = newCount };
        };
        tallies.add(date, updatedTally);
        updatedTally;
      };
    };
  };

  public query ({ caller }) func getTodayMentalDietTally(date : Int) : async ?MentalDietTally.Type {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can view mental diet tally");
    };
    switch (userMentalDietTallies.get(caller)) {
      case (null) { null };
      case (?tallies) { tallies.get(date) };
    };
  };

  // I AM Resets
  public shared ({ caller }) func addIAmReset(oldFeeling : Text, newIdentity : Text) : async Nat {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can add I AM resets");
    };
    let newId = getNextId("iAmReset");
    let newReset = {
      id = newId;
      oldFeeling;
      newIdentity;
      timestamp = Time.now();
    };
    let resets = switch (userIAmResets.get(caller)) {
      case (null) { [newReset] };
      case (?existing) { existing.concat([newReset]) };
    };
    userIAmResets.add(caller, resets);
    newId;
  };

  public query ({ caller }) func getRecentIAmResets(limit : Nat) : async [IAmReset.Type] {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can view I AM resets");
    };
    switch (userIAmResets.get(caller)) {
      case (null) { [] };
      case (?resets) {
        let size = resets.size();
        if (size <= limit) { resets } else { resets.sliceToArray(Nat.sub(size, limit), size) };
      };
    };
  };

  // Script Doctor
  public shared ({ caller }) func addScriptDoctorEntry(badScene : Text, goodScene : Text, revisedScript : Text) : async Nat {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can add script doctor entries");
    };
    let newId = getNextId("scriptDoctorEntry");
    let newEntry = {
      id = newId;
      badScene;
      goodScene;
      revisedScript;
      date = Time.now();
    };
    let entries = switch (userScriptDoctorEntries.get(caller)) {
      case (null) {
        let newMap = Map.empty<Nat, ScriptDoctorEntry.Type>();
        newMap.add(newId, newEntry);
        newMap;
      };
      case (?existingMap) {
        existingMap.add(newId, newEntry);
        existingMap;
      };
    };
    userScriptDoctorEntries.add(caller, entries);
    newId;
  };

  public query ({ caller }) func getScriptDoctorEntries() : async [ScriptDoctorEntry.Type] {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can view script doctor entries");
    };
    switch (userScriptDoctorEntries.get(caller)) {
      case (null) { [] };
      case (?entries) { entries.values().toArray() };
    };
  };

  // Milestone Badges — updated to accept totalAffirmations and goalsCompleted
  public query ({ caller }) func getMilestoneBadges(streakCount : Nat, totalAffirmations : Nat, goalsCompleted : Nat) : async [MilestoneBadge] {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can view milestone badges");
    };
    var badges : [MilestoneBadge] = [];
    if (streakCount >= 7) {
      badges := badges.concat([#days7]);
    };
    if (streakCount >= 30) {
      badges := badges.concat([#days30]);
    };
    if (streakCount >= 100) {
      badges := badges.concat([#days100]);
    };
    if (streakCount >= 365) {
      badges := badges.concat([#days365]);
    };
    if (goalsCompleted >= 1) {
      badges := badges.concat([#firstGoal]);
    };
    if (totalAffirmations >= 10) {
      badges := badges.concat([#affirmationStarter]);
    };
    if (totalAffirmations >= 50) {
      badges := badges.concat([#affirmationPro]);
    };
    if (goalsCompleted >= 5) {
      badges := badges.concat([#goalAchiever]);
    };
    badges.sort();
  };

  // Growth Stats — returns backend-known counts
  public query ({ caller }) func getGrowthStats() : async GrowthStats {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can view growth stats");
    };
    let totalAffirmations = switch (userAffirmations.get(caller)) {
      case (null) { 0 };
      case (?map) { map.size() };
    };
    let totalGoals = switch (userGoals.get(caller)) {
      case (null) { 0 };
      case (?goals) { goals.size() };
    };
    let totalSessions = switch (user369SessionCounts.get(caller)) {
      case (null) { 0 };
      case (?count) { count };
    };
    { totalAffirmations; totalGoals; totalSessions };
  };

  // Increment 369 session counter for the caller
  public shared ({ caller }) func increment369SessionCount() : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can increment session count");
    };
    let current = switch (user369SessionCounts.get(caller)) {
      case (null) { 0 };
      case (?count) { count };
    };
    user369SessionCounts.add(caller, current + 1);
  };
};
