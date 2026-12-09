# Training vs Inference

![Training vs Inference Diagram](./training-vs-inference-diagram.svg)

> **Analogy:** Think of preparing for an interview:
> - **Training** = Studying concepts, practicing questions, and learning from mistakes (**Model learns**).
> - **Inference** = Attending the actual interview and using what you learned to answer questions (**Model uses what it learned**).

---

## 1. Training — How Does a Model Learn?

**Definition:** Training is the process where a model learns patterns from a dataset by adjusting its internal parameters (**weights** and **biases**).

### Step-by-Step Process (e.g., Spam Detection)
1. Collect a large dataset of emails.
2. Label emails as **Spam** or **Not Spam**.
3. Convert the data into numerical representations.
4. Feed the data into the model (**Forward Propagation**).
5. The model predicts whether an email is spam.
6. Calculate the **loss** (prediction error).
7. Use **backpropagation** to calculate gradients.
8. An **optimizer** updates the model parameters.
9. Repeat across many **batches** and **epochs**.

> **Key Point:** During training, model parameters (weights and biases) are actively updated to improve performance.

---

## 2. Inference — How Does a Model Work After Training?

**Definition:** Inference is the process of using a trained model to generate a prediction or response for new, unseen input.

### LLM Inference Steps (e.g., Asking ChatGPT *"What is Machine Learning?"*)
1. Your prompt is received.
2. The text is **tokenized**.
3. Tokens are converted into numerical representations.
4. The model processes them using its learned parameters.
5. It predicts the **next token**.
6. The process repeats until the full response is generated.

> **Key Point:** In ordinary inference, the model's learned weights are **fixed** and are not updated just because you send it a prompt.

---

## 3. Training vs Inference — Interview Comparison

| Feature | Training | Inference |
| :--- | :--- | :--- |
| **Purpose** | Learn patterns | Make predictions / generate outputs |
| **Input** | Training dataset | New input / user prompt |
| **Weights** | Updated | Usually fixed (frozen) |
| **Backpropagation** | Used (Yes) | Not normally used (No) |
| **Computation** | Often intensive | Depends on model and workload |
| **Frequency** | Periodic | Every time the model is used |

---

## 4. Important Concepts

### A. Parameters
Values **learned by the model** during training.
- *Examples:* Weights, Biases.
- For an LLM, parameters are the learned numerical values that determine how it processes and generates language.

### B. Hyperparameters
Configuration choices **set before/for training** that control the learning process.
- *Examples:* Learning rate, Batch size, Number of epochs, Number of layers, Dropout rate.

> **Remember:** **Parameters** = Learned by the model. **Hyperparameters** = Configured for the training process.

### C. GPUs — Why Are They Needed?
Training and running deep learning models involve enormous numbers of mathematical operations, especially **matrix multiplications**.
- **CPU:** General-purpose sequential processing.
- **GPU:** Highly parallel computation (ideal for matrix math in both training and inference).
- **TPU:** Specialized hardware designed specifically for machine learning workloads.

---

## 5. Fine-Tuning (Important GenAI Concept)

**Fine-tuning** means taking an already **pretrained** model (like a base LLM) and training it further on a smaller, task- or domain-specific dataset so it adapts to a particular industry or use case.

---

## 6. Interview Questions

1. What is model training?
2. What is inference?
3. What is the difference between training and inference?
4. Are weights updated during inference?
5. What is the difference between parameters and hyperparameters?
6. Why are GPUs used in deep learning?
7. What is fine-tuning?
8. What is the difference between an epoch and an iteration?

---

## 7. Key Takeaway

- **Training** = Learning from data (weights are updated).
- **Inference** = Using learned knowledge to generate predictions (weights are fixed).

---

## 8. Self-Check Quiz (Module 1 Final Checkpoint)

1. **When are model weights normally updated?**
   - **Answer:** During training
2. **Which of these is a hyperparameter?**
   - **Answer:** Learning rate
3. **What happens when you ask a trained LLM a question?**
   - **Answer:** It performs inference
4. **What is fine-tuning?**
   - **Answer:** Further training a pretrained model on a specific dataset
