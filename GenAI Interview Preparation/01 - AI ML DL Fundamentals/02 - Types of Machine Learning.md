# Types of Machine Learning

![Types of Machine Learning Diagram](./types-of-ml-diagram.svg)

Machine Learning is commonly divided into three major types: **Supervised**, **Unsupervised**, and **Reinforcement Learning**.

---

## 1. Supervised Learning

**Definition:** Supervised learning is a type of ML where a model learns from **labeled data** (each training example includes both the input and the known correct answer).

### Example: House Price Prediction

| Input (Features) | Output (Label) |
| :--- | :--- |
| 2 bedrooms, 1000 sq ft | ₹40 lakh |
| 3 bedrooms, 1500 sq ft | ₹60 lakh |
| 4 bedrooms, 2000 sq ft | ₹80 lakh |

The model learns the relationship between the input features and the output label.

### Two Major Types
1. **Classification:** Predicts a category.
   - *Examples:* Spam or Not Spam, Disease or No Disease, Fraud or Not Fraud
2. **Regression:** Predicts a continuous numerical value.
   - *Examples:* House price, Temperature, Salary prediction

---

## 2. Unsupervised Learning

**Definition:** Unsupervised learning is a type of ML where a model learns patterns from **unlabeled data**. There is no predefined correct output.

### Example: Customer Segmentation
An e-commerce company has customer data without predefined categories; the algorithm groups similar customers based on their purchasing behavior.

### Major Techniques
1. **Clustering:** Groups similar data points (e.g., K-Means clustering, customer segmentation, grouping similar documents).
2. **Dimensionality Reduction:** Reduces the number of features while retaining useful information (e.g., PCA).
3. **Association:** Finds relationships between items.

---

## 3. Reinforcement Learning (RL)

**Definition:** Reinforcement Learning is a type of ML where an **agent** learns by interacting with an **environment** through trial and error, receiving **rewards** or **penalties**.

### Example: Training a Robot to Navigate a Maze
- **Agent:** Robot
- **Environment:** Maze
- **Action:** Move left, right, forward
- **Reward:** Positive reward for reaching the destination
- **Penalty:** Negative reward for hitting an obstacle

### Important Terminology

| Term | Meaning |
| :--- | :--- |
| **Agent** | Learner or decision-maker |
| **Environment** | World where the agent operates |
| **State** | Current situation |
| **Action** | What the agent does |
| **Reward** | Feedback received |
| **Policy** | Strategy for choosing actions |

*Examples:* Robotics, game-playing agents.

---

## 4. Comparison (Important for Interviews)

| Feature | Supervised | Unsupervised | Reinforcement |
| :--- | :--- | :--- | :--- |
| **Data** | Labeled | Unlabeled | Interaction experience |
| **Learning / Goal** | Input → known output (predict output) | Find hidden patterns | Trial and error (maximize reward) |
| **Feedback** | Correct labels | No predefined labels | Rewards / penalties |
| **Example** | Spam detection, house price prediction | Customer grouping | Robot navigation |

---

## 5. Interview Questions

1. What is supervised learning?
2. What is the difference between classification and regression?
3. What is unsupervised learning?
4. What is clustering?
5. Explain reinforcement learning.
6. What are agent, state, action, and reward?
7. What is the difference between supervised and unsupervised learning?

---

## 6. Key Takeaway

1. **Supervised** = Learn using answers.
2. **Unsupervised** = Discover patterns.
3. **Reinforcement** = Learn using rewards.

---

## 7. Self-Check Quiz

1. **You train a model using emails labeled Spam and Not Spam. Which learning type?**
   - **Answer:** Supervised Learning (Classification)
2. **An algorithm groups customers based on shopping behavior without predefined categories.**
   - **Answer:** Clustering (Unsupervised Learning)
3. **A robot receives a reward when it successfully reaches its destination.**
   - **Answer:** Reinforcement Learning
