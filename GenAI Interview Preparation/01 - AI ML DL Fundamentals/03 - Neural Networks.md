# Artificial Neural Networks (ANN)

![Neural Network Architecture and Artificial Neuron](./neural-network-diagram.svg)

> **Central Idea:** A neural network learns by adjusting numerical values called **weights** and **biases** to produce better predictions.

---

## 1. Definition

A **Neural Network** is a machine learning model inspired by the interconnected structure of biological neurons. It consists of layers of interconnected artificial neurons that process information and learn patterns from data.

*Example:* Predicting whether an email is spam by passing features (email length, number of links, suspicious keywords) through multiple layers to produce a prediction.

---

## 2. Structure (Architecture)

A basic neural network has three types of layers:

1. **Input Layer**
   - Receives input data.
   - Each neuron represents an input feature (e.g., email length, number of links, suspicious keywords).
2. **Hidden Layers**
   - Process the input information using weights, biases, and activation functions.
   - Learn complex patterns and relationships (can contain multiple layers and neurons).
3. **Output Layer**
   - Produces the final prediction (e.g., `Spam = 1`, `Not Spam = 0`).

**Flow:** `Input Layer (Features)` → `Hidden Layers (Weights + Biases + Activation)` → `Output Layer (Prediction)`

---

## 3. Artificial Neuron — The Basic Building Block

An artificial neuron receives inputs, multiplies them by weights, adds a bias, and applies an activation function:

$$z = w_1 x_1 + w_2 x_2 + \cdots + w_n x_n + b$$

$$\text{Output} = f(z)$$

Where:
- $x$ = Input
- $w$ = Weight
- $b$ = Bias
- $f$ = Activation function

---

## 4. Important Components of a Neuron

### A. Weights ($w$)
Weights determine how important each input is when making a prediction. They are learned and adjusted during training.

*Example (Spam Prediction):*

| Input Feature | Weight |
| :--- | :--- |
| Suspicious keywords | `0.8` |
| Number of links | `0.6` |
| Email length | `0.2` |

A higher weight means that input has a stronger influence on the neuron's calculation.

### B. Bias ($b$)
Bias is an additional learnable parameter added to the weighted sum. It allows a neuron to shift its output independently of the input values, making the model more flexible.

### C. Activation Function ($f$)
An activation function introduces **non-linearity**, allowing neural networks to learn complex patterns. Without non-linear activation functions, stacking multiple linear layers would still behave like a single linear transformation.

| Function | Formula | Range | Main Use |
| :--- | :--- | :--- | :--- |
| **ReLU** | $f(x) = \max(0, x)$ | $[0, \infty)$ | Common hidden-layer activation (negative values become 0) |
| **Sigmoid** | $f(x) = \frac{1}{1 + e^{-x}}$ | $(0, 1)$ | Binary classification output probabilities |
| **Tanh** | $f(x) = \tanh(x)$ | $(-1, 1)$ | Hidden layers in older/recurrent networks |
| **Softmax** | $f(z_i) = \frac{e^{z_i}}{\sum_j e^{z_j}}$ | $(0, 1)$ (sum = 1) | Multi-class probability distribution |

> **Interview Tip:** Know why **ReLU** is commonly used in hidden layers (avoids vanishing gradient for positive values and is computationally fast) and why **Sigmoid** / **Softmax** are used in output layers.

---

## 5. How Does a Neural Network Learn?

A neural network learns through an iterative 5-step cycle:

1. **Input Data** — Training examples enter the network.
2. **Forward Propagation** — Calculate the model's prediction.
3. **Loss Calculation** — Measure prediction error using a loss function.
4. **Backpropagation** — Calculate gradients of the loss with respect to parameters using the chain rule.
5. **Weight Update** — Optimizer updates weights and biases using those gradients.

*(Repeat until the model learns sufficiently.)*

| Term | Meaning |
| :--- | :--- |
| **Forward propagation** | Calculates model prediction |
| **Loss function** | Measures prediction error |
| **Backpropagation** | Calculates gradients using the chain rule |
| **Gradient descent** | Updates parameters to reduce loss |
| **Optimizer** | Algorithm controlling parameter updates |

> **Key Distinction:** **Backpropagation** calculates gradients; the **optimizer** uses those gradients to update weights and biases.

*Example:* Actual house price = ₹50 lakh, Predicted = ₹40 lakh → Error = 10. The loss function measures this error, backpropagation computes how each parameter contributed, and the optimizer updates weights and biases to reduce future errors.

---

## 6. Important Terminology

- **Epoch:** One complete pass through the entire training dataset.
- **Batch:** A subset of training data processed together.
- **Iteration:** One parameter-update step.
- **Learning Rate:** Controls the size of parameter updates.
- **Overfitting:** Model performs well on training data but poorly on unseen data.
- **Underfitting:** Model fails to learn the underlying patterns adequately.

---

## 7. Interview Questions

1. What is a neural network?
2. What is an artificial neuron?
3. What are weights and biases?
4. Why do we need activation functions?
5. What is ReLU?
6. What is forward propagation?
7. What is backpropagation?
8. What is gradient descent?
9. What is an epoch?
10. What is overfitting?
11. What is the difference between sigmoid and softmax?
12. What is the role of a learning rate?

---

## 8. Key Takeaway

Neural networks learn by adjusting **weights** and **biases** using gradients calculated through **backpropagation** and applied by an **optimizer**.

---

## 9. Self-Check Quiz

1. **What is the main purpose of weights in a neural network?**
   - **Answer:** Determine the influence of inputs
2. **Why are activation functions used?**
   - **Answer:** To introduce non-linearity
3. **What does backpropagation calculate?**
   - **Answer:** The gradients of the loss with respect to parameters
4. **Which component actually updates weights using gradients?**
   - **Answer:** Optimizer
