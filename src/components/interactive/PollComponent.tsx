'use client'

import { useState, useEffect } from 'react'
import { Poll } from '../../types'
import { useApp } from '../../app/providers'

interface PollComponentProps {
  poll: Poll
  onVote: (optionIndex: number) => void
  onClose: () => void
  userVote?: number
}

export default function PollComponent({ poll, onVote, onClose, userVote }: PollComponentProps) {
  const [selectedOption, setSelectedOption] = useState<number>(userVote ?? -1)
  const [hasVoted, setHasVoted] = useState(userVote !== undefined)
  const [showResults, setShowResults] = useState(false)
  const { connectionStatus, isOfflineMode, user } = useApp()

  const totalVotes = Object.values(poll.votes).reduce((sum, voters) => sum + voters.length, 0)

  const handleVote = () => {
    if (selectedOption === -1 || hasVoted) return

    if (isOfflineMode) {
      // Store vote locally for sync later
      const offlineVote = {
        pollId: poll.id,
        optionIndex: selectedOption,
        timestamp: new Date().toISOString(),
        synced: false
      }
      
      const stored = localStorage.getItem('offlineVotes') || '[]'
      const votes = JSON.parse(stored)
      votes.push(offlineVote)
      localStorage.setItem('offlineVotes', JSON.stringify(votes))
    }

    onVote(selectedOption)
    setHasVoted(true)
    setShowResults(true)
  }

  const getVotePercentage = (optionIndex: number) => {
    if (totalVotes === 0) return 0
    const optionVotes = poll.votes[optionIndex]?.length || 0
    return Math.round((optionVotes / totalVotes) * 100)
  }

  const getVoteCount = (optionIndex: number) => {
    return poll.votes[optionIndex]?.length || 0
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-lg">
        {/* Header */}
        <div className="bg-primary-600 text-white p-4 rounded-t-lg">
          <div className="flex justify-between items-center">
            <div className="flex items-center space-x-2">
              <span className="text-2xl">📊</span>
              <h2 className="text-lg font-bold">Live Poll</h2>
            </div>
            <button onClick={onClose} className="text-white hover:text-gray-200">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-6">
          {/* Connection Warning */}
          {connectionStatus.quality === 'poor' && (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mb-4">
              <p className="text-sm text-blue-800">
                📶 Your vote will be saved locally and synced when connection improves.
              </p>
            </div>
          )}

          {/* Question */}
          <h3 className="text-xl font-semibold text-gray-900 mb-6 leading-relaxed">
            {poll.question}
          </h3>

          {/* Options */}
          <div className="space-y-3">
            {poll.options.map((option, index) => (
              <PollOption
                key={index}
                option={option}
                index={index}
                isSelected={selectedOption === index}
                userVoted={selectedOption}
                showResults={showResults || hasVoted}
                votePercentage={getVotePercentage(index)}
                voteCount={getVoteCount(index)}
                onSelect={() => !hasVoted && setSelectedOption(index)}
                disabled={hasVoted}
              />
            ))}
          </div>

          {/* Vote Button */}
          {!hasVoted && (
            <div className="mt-6">
              <button
                onClick={handleVote}
                disabled={selectedOption === -1}
                className="w-full btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Submit Vote
              </button>
              {selectedOption === -1 && (
                <p className="text-sm text-gray-500 text-center mt-2">
                  Please select an option to vote
                </p>
              )}
            </div>
          )}

          {/* Results Summary */}
          {(showResults || hasVoted) && (
            <div className="mt-6 pt-4 border-t">
              <div className="text-center text-sm text-gray-600">
                <p className="font-medium">Total Votes: {totalVotes}</p>
                <p className="text-xs mt-1">
                  Poll created {new Date(poll.createdAt).toLocaleDateString()}
                </p>
                {isOfflineMode && (
                  <p className="text-xs text-blue-600 mt-1">
                    Your vote will sync when you&apos;re back online
                  </p>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

interface PollOptionProps {
  option: string
  index: number
  isSelected: boolean
  userVoted: number
  showResults: boolean
  votePercentage: number
  voteCount: number
  onSelect: () => void
  disabled: boolean
}

function PollOption({
  option,
  index,
  isSelected,
  userVoted,
  showResults,
  votePercentage,
  voteCount,
  onSelect,
  disabled
}: PollOptionProps) {
  const isUserChoice = userVoted === index

  return (
    <button
      onClick={onSelect}
      disabled={disabled}
      className={`w-full text-left p-4 rounded-lg border transition-all relative overflow-hidden ${
        disabled
          ? 'cursor-not-allowed'
          : 'cursor-pointer hover:border-gray-300 hover:bg-gray-50'
      } ${
        isSelected && !disabled
          ? 'border-primary-500 bg-primary-50 ring-1 ring-primary-500'
          : 'border-gray-200'
      } ${
        isUserChoice && showResults
          ? 'bg-primary-100 border-primary-400'
          : ''
      }`}
    >
      {/* Background Bar for Results */}
      {showResults && (
        <div 
          className="absolute inset-0 bg-gray-100 transition-all duration-1000 ease-out"
          style={{ width: `${votePercentage}%` }}
        />
      )}

      {/* Content */}
      <div className="relative flex items-center justify-between">
        <div className="flex items-center space-x-3">
          {/* Radio Button */}
          <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center transition-colors ${
            isSelected && !disabled
              ? 'border-primary-500 bg-primary-500'
              : disabled && isUserChoice
              ? 'border-primary-400 bg-primary-400'
              : 'border-gray-300'
          }`}>
            {(isSelected || (disabled && isUserChoice)) && (
              <div className="w-2 h-2 bg-white rounded-full" />
            )}
          </div>

          {/* Option Text */}
          <span className="font-medium text-gray-900">{option}</span>
          
          {/* User Choice Indicator */}
          {isUserChoice && showResults && (
            <span className="text-primary-600 text-sm font-medium">Your choice</span>
          )}
        </div>

        {/* Results */}
        {showResults && (
          <div className="flex items-center space-x-2 text-sm">
            <span className="font-medium text-gray-700">{votePercentage}%</span>
            <span className="text-gray-500">({voteCount})</span>
          </div>
        )}
      </div>
    </button>
  )
}