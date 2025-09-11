'use client'

import { useState, useEffect } from 'react'
import { Quiz, QuizQuestion, QuizResult } from '../../types'
import { useApp } from '../../app/providers'

interface QuizComponentProps {
  quiz: Quiz
  onSubmit: (answers: number[]) => void
  onClose: () => void
}

export default function QuizComponent({ quiz, onSubmit, onClose }: QuizComponentProps) {
  const [answers, setAnswers] = useState<number[]>([])
  const [currentQuestion, setCurrentQuestion] = useState(0)
  const [timeLeft, setTimeLeft] = useState(quiz.timeLimit || 300) // 5 minutes default
  const [isSubmitted, setIsSubmitted] = useState(false)
  const [showResults, setShowResults] = useState(false)
  const { connectionStatus, isOfflineMode } = useApp()

  useEffect(() => {
    // Initialize answers array
    setAnswers(new Array(quiz.questions.length).fill(-1))
  }, [quiz.questions.length])

  useEffect(() => {
    if (quiz.timeLimit && timeLeft > 0 && !isSubmitted) {
      const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000)
      return () => clearTimeout(timer)
    } else if (timeLeft === 0 && !isSubmitted) {
      handleSubmit()
    }
  }, [timeLeft, isSubmitted, quiz.timeLimit]) // eslint-disable-line react-hooks/exhaustive-deps

  const handleAnswerSelect = (questionIndex: number, answerIndex: number) => {
    const newAnswers = [...answers]
    newAnswers[questionIndex] = answerIndex
    setAnswers(newAnswers)
  }

  const handleSubmit = () => {
    if (isOfflineMode) {
      // Store answers locally for sync later
      const offlineQuizResult = {
        quizId: quiz.id,
        answers,
        timestamp: new Date().toISOString(),
        synced: false
      }
      
      const stored = localStorage.getItem('offlineQuizResults') || '[]'
      const results = JSON.parse(stored)
      results.push(offlineQuizResult)
      localStorage.setItem('offlineQuizResults', JSON.stringify(results))
    }

    onSubmit(answers)
    setIsSubmitted(true)
    setShowResults(true)
  }

  const calculateScore = () => {
    let correct = 0
    quiz.questions.forEach((question, index) => {
      if (answers[index] === question.correctAnswer) {
        correct++
      }
    })
    return (correct / quiz.questions.length) * 100
  }

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  const canSubmit = answers.every(answer => answer !== -1)

  if (showResults) {
    return (
      <QuizResults 
        quiz={quiz} 
        answers={answers} 
        score={calculateScore()} 
        onClose={onClose}
      />
    )
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="bg-primary-600 text-white p-4">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-bold">{quiz.title}</h2>
            <div className="flex items-center space-x-4">
              {quiz.timeLimit && (
                <div className="flex items-center space-x-1">
                  <span className="text-sm">⏱️</span>
                  <span className={`text-sm font-mono ${timeLeft < 60 ? 'text-red-200' : ''}`}>
                    {formatTime(timeLeft)}
                  </span>
                </div>
              )}
              <button onClick={onClose} className="text-white hover:text-gray-200">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          </div>
          
          {/* Progress Bar */}
          <div className="mt-3">
            <div className="flex justify-between text-sm mb-1">
              <span>Question {currentQuestion + 1} of {quiz.questions.length}</span>
              <span>{Math.round(((currentQuestion + 1) / quiz.questions.length) * 100)}%</span>
            </div>
            <div className="w-full bg-primary-500 rounded-full h-2">
              <div 
                className="bg-white rounded-full h-2 transition-all duration-300"
                style={{ width: `${((currentQuestion + 1) / quiz.questions.length) * 100}%` }}
              />
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto max-h-[60vh]">
          {connectionStatus.quality === 'poor' && (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mb-4">
              <p className="text-sm text-blue-800">
                📶 Low bandwidth detected. Quiz answers will be saved locally and synced when connection improves.
              </p>
            </div>
          )}

          <QuestionCard
            question={quiz.questions[currentQuestion]}
            questionIndex={currentQuestion}
            selectedAnswer={answers[currentQuestion]}
            onAnswerSelect={handleAnswerSelect}
            disabled={isSubmitted}
          />
        </div>

        {/* Navigation */}
        <div className="border-t p-4 bg-gray-50">
          <div className="flex justify-between items-center">
            <button
              onClick={() => setCurrentQuestion(Math.max(0, currentQuestion - 1))}
              disabled={currentQuestion === 0}
              className="btn-secondary disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Previous
            </button>

            <div className="flex space-x-2">
              {quiz.questions.map((_, index) => (
                <button
                  key={index}
                  onClick={() => setCurrentQuestion(index)}
                  className={`w-8 h-8 rounded-full text-sm font-medium transition-colors ${
                    index === currentQuestion
                      ? 'bg-primary-600 text-white'
                      : answers[index] !== -1
                      ? 'bg-green-100 text-green-700'
                      : 'bg-gray-200 text-gray-600'
                  }`}
                >
                  {index + 1}
                </button>
              ))}
            </div>

            {currentQuestion === quiz.questions.length - 1 ? (
              <button
                onClick={handleSubmit}
                disabled={!canSubmit}
                className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Submit Quiz
              </button>
            ) : (
              <button
                onClick={() => setCurrentQuestion(Math.min(quiz.questions.length - 1, currentQuestion + 1))}
                className="btn-primary"
              >
                Next
              </button>
            )}
          </div>

          {/* Submission Status */}
          <div className="mt-3 text-center">
            <p className="text-sm text-gray-600">
              {answers.filter(a => a !== -1).length} of {quiz.questions.length} questions answered
            </p>
            {!canSubmit && (
              <p className="text-xs text-red-600 mt-1">
                Please answer all questions before submitting
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

function QuestionCard({ 
  question, 
  questionIndex, 
  selectedAnswer, 
  onAnswerSelect, 
  disabled 
}: {
  question: QuizQuestion
  questionIndex: number
  selectedAnswer: number
  onAnswerSelect: (questionIndex: number, answerIndex: number) => void
  disabled: boolean
}) {
  return (
    <div className="space-y-4">
      <h3 className="text-lg font-medium text-gray-900 leading-relaxed">
        {question.question}
      </h3>
      
      <div className="space-y-3">
        {question.options.map((option, index) => (
          <button
            key={index}
            onClick={() => !disabled && onAnswerSelect(questionIndex, index)}
            disabled={disabled}
            className={`w-full text-left p-4 rounded-lg border transition-all ${
              selectedAnswer === index
                ? 'border-primary-500 bg-primary-50 ring-1 ring-primary-500'
                : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
            } ${disabled ? 'cursor-not-allowed opacity-60' : 'cursor-pointer'}`}
          >
            <div className="flex items-center space-x-3">
              <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${
                selectedAnswer === index 
                  ? 'border-primary-500 bg-primary-500' 
                  : 'border-gray-300'
              }`}>
                {selectedAnswer === index && (
                  <div className="w-2 h-2 bg-white rounded-full" />
                )}
              </div>
              <span className="flex-1">{option}</span>
            </div>
          </button>
        ))}
      </div>
    </div>
  )
}

function QuizResults({ 
  quiz, 
  answers, 
  score, 
  onClose 
}: {
  quiz: Quiz
  answers: number[]
  score: number
  onClose: () => void
}) {
  const getScoreColor = () => {
    if (score >= 80) return 'text-green-600'
    if (score >= 60) return 'text-yellow-600'
    return 'text-red-600'
  }

  const getScoreMessage = () => {
    if (score >= 80) return 'Excellent work! 🎉'
    if (score >= 60) return 'Good job! 👍'
    return 'Keep studying! 📚'
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-primary-600 to-primary-700 text-white p-6 text-center">
          <h2 className="text-2xl font-bold mb-2">Quiz Complete!</h2>
          <div className={`text-4xl font-bold ${getScoreColor()} bg-white rounded-lg py-4 px-6 inline-block`}>
            {Math.round(score)}%
          </div>
          <p className="mt-2 text-primary-100">{getScoreMessage()}</p>
        </div>

        {/* Results */}
        <div className="p-6 overflow-y-auto max-h-[60vh]">
          <div className="space-y-4">
            {quiz.questions.map((question, index) => {
              const isCorrect = answers[index] === question.correctAnswer
              const userAnswer = answers[index]
              
              return (
                <div key={index} className="border rounded-lg p-4">
                  <div className="flex items-start space-x-3">
                    <div className={`w-6 h-6 rounded-full flex items-center justify-center text-white text-sm font-bold ${
                      isCorrect ? 'bg-green-500' : 'bg-red-500'
                    }`}>
                      {isCorrect ? '✓' : '✗'}
                    </div>
                    <div className="flex-1">
                      <h4 className="font-medium text-gray-900 mb-2">
                        Question {index + 1}: {question.question}
                      </h4>
                      
                      <div className="space-y-2 text-sm">
                        <div>
                          <span className="font-medium text-gray-700">Your answer: </span>
                          <span className={isCorrect ? 'text-green-600' : 'text-red-600'}>
                            {question.options[userAnswer]}
                          </span>
                        </div>
                        
                        {!isCorrect && (
                          <div>
                            <span className="font-medium text-gray-700">Correct answer: </span>
                            <span className="text-green-600">
                              {question.options[question.correctAnswer]}
                            </span>
                          </div>
                        )}
                        
                        {question.explanation && (
                          <div className="bg-blue-50 p-3 rounded-lg mt-2">
                            <span className="font-medium text-blue-900">Explanation: </span>
                            <span className="text-blue-800">{question.explanation}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {/* Footer */}
        <div className="border-t p-4 bg-gray-50 text-center">
          <button onClick={onClose} className="btn-primary">
            Continue Learning
          </button>
        </div>
      </div>
    </div>
  )
}